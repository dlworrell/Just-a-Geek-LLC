#!/usr/bin/env python3
"""Source-grounded explanatory animation, not a spectral/Monte Carlo simulation.
Pillow, NumPy, Matplotlib and FFmpeg required. Run with Python 3.
"""
from pathlib import Path
import math, subprocess, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
BASE=Path(__file__).resolve().parent
W,H,FPS,DURATION=1280,720,24,54
BG='#101c2b'; FG='#edf3f8'; MUTED='#b3c0cf'; GRID='#44566b'
BLUE='#59d8ff'; GOLD='#ffc66c'; GREEN='#8ee0ab'
FONT=str(Path(matplotlib.get_data_path())/'fonts/ttf/DejaVuSans.ttf')
BOLD=str(Path(matplotlib.get_data_path())/'fonts/ttf/DejaVuSans-Bold.ttf')
def font(size,bold=False):return ImageFont.truetype(BOLD if bold else FONT,size)
F={s:font(s) for s in [18,20,22,24,26,28,32,36,42]}
def text(d,xy,s,size=24,color=FG,anchor=None,bold=False):
 d.text(xy,s,font=font(size,True) if bold else F[size],fill=color,anchor=anchor)
def arrow(d,a,b,color=FG,width=3):
 d.line([a,b],fill=color,width=width)
 v=np.array(b)-np.array(a);v=v/np.linalg.norm(v);p=np.array([-v[1],v[0]])
 d.polygon([b,tuple(np.array(b)-v*13+p*6),tuple(np.array(b)-v*13-p*6)],fill=color)
def math_image(key,expr,size=28):
 path=BASE/(key+'.png')
 fig=plt.figure(figsize=(11,1.2));fig.patch.set_alpha(0)
 obj=fig.text(.03,.45,'$'+expr+'$',fontsize=size,color=FG)
 fig.savefig(path,dpi=150,transparent=True,bbox_inches='tight',pad_inches=.06)
 plt.close(fig)
 im=Image.open(path).convert('RGBA')
 if im.width>1140: im.thumbnail((1140,160))
 return im
MATH={
 'modes':math_image('equation_modes',r'Q^{\pm}=(Q_x\pm iQ_z)/\sqrt{2}',28),
 'coupling':math_image('equation_coupling',r'H_{\mathrm{sp-ph}}=-\lambda\sum_i\left(Q_{ix}\tau_{ix}+Q_{iz}\tau_{iz}\right)',26),
 'mixing':math_image('equation_mixing',r'\Sigma_{xz}\propto -i s z,\quad \Sigma_{zx}\propto +i s z\qquad(s=\pm1)',27),
 'phase':math_image('equation_phase',r'C_3 Q^{\pm}=e^{\pm i2\pi/3}Q^{\pm}',28)
}
def eq(im,key,y):
 p=MATH[key];im.alpha_composite(p,((W-p.width)//2,y))
# Exact six-oxygen basis from the source Supplement, Eqs. S1 and S2.
AXES=np.eye(3)
POS=np.array([AXES[0],-AXES[0],AXES[1],-AXES[1],AXES[2],-AXES[2]])
QA=np.array([.5,.5,-.5,-.5,0,0])
QB=np.array([-1,-1,-1,-1,2,2])/(2*np.sqrt(3))
PROJ=np.array([[1,-1,0],[1,1,-2]],float)/np.array([[np.sqrt(2)],[np.sqrt(6)]])
LABELS=['+x','−x','+y','−y','+z','−z']
def radial(mode,phase):
 if mode=='x':return QA*np.cos(phase)
 if mode=='z':return QB*np.cos(phase)
 sign=1 if mode=='+' else -1
 return (QA*np.cos(phase)+sign*QB*np.sin(phase))/np.sqrt(2)
def cage(d,c,mode,phase,color,r=145,labels=True):
 c=np.array(c);units=POS@PROJ.T;units[:,1]*=-1
 q=radial(mode,phase)
 equilibrium=c+r*units
 live=c+(r+65*q[:,None])*units
 for i in range(6):
  for j in range(i+1,6):
   if np.dot(POS[i],POS[j])==0:d.line([tuple(equilibrium[i]),tuple(equilibrium[j])],fill=GRID,width=1)
 for i in range(6):
  d.line([tuple(c+(r-32)*units[i]),tuple(c+(r+32)*units[i])],fill=MUTED,width=2)
  d.ellipse([*(equilibrium[i]-5),*(equilibrium[i]+5)],outline=MUTED,width=1)
  x,y=live[i]
  if mode=='-':d.polygon([(x,y-12),(x+12,y),(x,y+12),(x-12,y)],fill=color)
  else:d.ellipse((x-11,y-11,x+11,y+11),fill=color)
  if labels:text(d,tuple(c+(r+65)*units[i]),LABELS[i],20,MUTED,anchor='mm')
 d.ellipse((c[0]-19,c[1]-19,c[0]+19,c[1]+19),fill=FG)
 text(d,tuple(c),'M',20,BG,anchor='mm')
 return live

def spectrum(d,box,split=0,reverse=False,channel=False):
 x0,y0,x1,y1=box
 d.line([(x0,y0),(x0,y1),(x1,y1)],fill=MUTED,width=2)
 text(d,(x0,y0-28),'Intensity (arbitrary units)',20,MUTED)
 text(d,((x0+x1)/2,y1+28),'Raman shift (schematic)',20,MUTED,anchor='mm')
 x=np.linspace(0,1,350)
 centers=[.57-.18*split,.57+.18*split]
 if reverse:centers=centers[::-1]
 for k,mu in enumerate(centers):
  y=.055**2/((x-mu)**2+.055**2)
  points=[(x0+float(a)*(x1-x0),y1-float(b)*(y1-y0)*.73) for a,b in zip(x,y)]
  d.line(points,fill=[BLUE,GOLD][k],width=4)
  xp=x0+mu*(x1-x0)
  label=['Q+','Q−'][k] if not channel else ['σ+ / σ−','σ− / σ+'][k]
  if abs(split)>.4:text(d,(xp,y0+15),label,22,[BLUE,GOLD][k],anchor='mm')
 if abs(split)<.2:text(d,(x0+.57*(x1-x0),y0+15),'Same frequency',22,FG,anchor='mm')
 for mu in centers:d.line([(x0+mu*(x1-x0),y1),(x0+mu*(x1-x0),y1+7)],fill=MUTED,width=2)

def caption(d,line1,line2=''):
 d.rectangle((0,575,W,668),fill='#18283a')
 text(d,(W/2,603),line1,26,FG,anchor='mm')
 if line2:text(d,(W/2,641),line2,24,MUTED,anchor='mm')
def header(d,title,sub):
 text(d,(48,34),title,36,FG,bold=True)
 text(d,(48,90),sub,22,MUTED)
def footer(d,t):
 text(d,(48,688),'Sutcliffe et al. · arXiv:2506.18978v2 · explanatory animation',18,MUTED,anchor='lm')
 text(d,(1232,688),f'{int(t):02d} / 54 s',18,MUTED,anchor='rm')
 d.rectangle((0,712,int(W*t/DURATION),719),fill=BLUE)

def frame(t):
 im=Image.new('RGBA',(W,H),BG);d=ImageDraw.Draw(im)
 if t<8:
  header(d,'1  Two vibration modes share one frequency','Symmetric reference state · oxygen cage viewed along [111]')
  cage(d,(320,320),'x',2*math.pi*.58*t,BLUE,r=105)
  cage(d,(950,320),'z',2*math.pi*.58*t,GOLD,r=105)
  text(d,(320,145),'Qx',28,BLUE,anchor='mm');text(d,(950,145),'Qz',28,GOLD,anchor='mm')
  text(d,(320,491),'Same frequency Ω₀',24,FG,anchor='mm');text(d,(950,491),'Same frequency Ω₀',24,FG,anchor='mm')
  caption(d,'The two Eg modes stretch and compress the oxygen cage.','Motion is slowed and enlarged; central ion M remains fixed.')
 elif t<18:
  header(d,'2  Octupolar order changes the phonon response','Indirect route · the linear phonon vertex couples to quadrupoles')
  boxes=[(70,188,370,285),(488,188,792,285),(909,188,1210,285)]
  for box in boxes:d.rounded_rectangle(box,radius=12,fill='#1d3045')
  for c,a,b in [(220,'Octupolar order','τy background'),(640,'Quadrupolar','correlations'),(1060,'Phonon','self-energy')]:
   text(d,(c,220),a,26,FG,anchor='mm');text(d,(c,257),b,24,MUTED,anchor='mm')
  arrow(d,(382,236),(476,236),BLUE);arrow(d,(804,236),(897,236),GOLD)
  for a,b in [((382,236),(468,236)),((804,236),(888,236))]:
   f=((t-8)*.6)%1;pt=np.array(a)+(np.array(b)-np.array(a))*f
   d.ellipse((pt[0]-5,pt[1]-5,pt[0]+5,pt[1]+5),fill=FG)
  eq(im,'coupling',315);eq(im,'mixing',450)
  caption(d,'Two quadrupole vertices generate the second-order response.','Octupolar order makes the off-diagonal mixing imaginary and antisymmetric.')
 elif t<32:
  header(d,'3  Two pseudochiral modes emerge','Relative phase differs across atoms · each trajectory remains straight')
  cage(d,(310,320),'+',2*math.pi*.52*(t-18),BLUE,r=105)
  cage(d,(970,320),'-',2*math.pi*.68*(t-18),GOLD,r=105)
  text(d,(310,145),'Q+  ·  one phase pattern',26,BLUE,anchor='mm')
  text(d,(970,145),'Q−  ·  opposite phase pattern',26,GOLD,anchor='mm')
  eq(im,'modes',475)
  caption(d,'The phase pattern carries opposite pseudo-angular momentum.','No circular atomic motion and no ordinary mechanical angular momentum.')
 elif t<44:
  header(d,'4  Read the modes with polarized Raman light','Proposed [111] backscattering geometry · illustrative peak positions')
  cage(d,(348,343),'+',2*math.pi*.56*(t-32),BLUE,r=99,labels=False)
  text(d,(345,182),'Oxygen cage',24,FG,anchor='mm')
  arrow(d,(72,300),(247,300),GREEN,width=5)
  text(d,(135,251),'Incident light',20,GREEN,anchor='mm')
  arrow(d,(251,389),(72,389),GOLD,width=5)
  text(d,(136,429),'Scattered light',20,GOLD,anchor='mm')
  text(d,(349,490),'Circular polarization analysis',22,FG,anchor='mm')
  spectrum(d,(690,236,1200,460),split=min((t-32)/2,1),channel=True)
  caption(d,'Opposite cross-circular channels select the opposite modes.','Separated Raman peaks are the proposed signature of octupolar order.')
 else:
  header(d,'5  Reverse the octupolar order','The sign of the mixing reverses · mode frequency ordering swaps')
  u=min(max((t-47)/2,0),1);smooth=u*u*(3-2*u)
  text(d,(W/2,170),'s = +1' if t<48 else 's = −1',32,FG,anchor='mm')
  # Smooth passage depicts a comparison of the two domains, not a switching trajectory.
  spectrum(d,(236,248,1050,449),split=1-2*smooth)
  eq(im,'phase',488)
  caption(d,'Same two phase patterns; reversed frequency ordering.','Domain comparison only: the movie does not simulate switching dynamics.')
 footer(ImageDraw.Draw(im),t)
 return im.convert('RGB')

def verify_geometry():
 # Every displacement vector is parallel to its equilibrium radial direction.
 for mode in ['x','z','+','-']:
  for p in np.linspace(0,2*np.pi,101):
   u=POS*radial(mode,p)[:,None]
   v=POS*(radial(mode,p+1e-5)-radial(mode,p-1e-5))[:,None]/2e-5
   assert np.allclose(np.cross(POS,u),0)
   assert np.allclose(np.cross(u,v),0)
 plus=(POS*QA[:,None]+1j*POS*QB[:,None])/np.sqrt(2)
 minus=(POS*QA[:,None]-1j*POS*QB[:,None])/np.sqrt(2)
 assert np.allclose(plus.conj(),minus)
 assert np.isclose(np.sum(np.abs(plus)**2),1)
 print('Verified: normalized conjugate modes; zero local rotational motion.',flush=True)

def main():
 verify_geometry()
 for t in [3,12,22,37,46,51]:frame(t).save(BASE/f'review-{t:02}.png')
 cmd=['ffmpeg','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}',
      '-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast',
      '-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',
      str(BASE/'Octupolar_Phonons_Explained.mp4')]
 with (BASE/'render.log').open('w') as log:
  process=subprocess.Popen(cmd,stdin=subprocess.PIPE,stderr=log)
  for i in range(FPS*DURATION):
   process.stdin.write(frame(i/FPS).tobytes())
   if i%(FPS*10)==0:print(f'Rendered {i/FPS:.0f} / {DURATION} s',flush=True)
  process.stdin.close();code=process.wait()
  if code:raise RuntimeError('FFmpeg failed. See render.log.')
 print('Video complete',flush=True)
if __name__=='__main__':main()
