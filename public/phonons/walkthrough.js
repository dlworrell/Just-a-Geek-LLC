// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
(() => {
'use strict';
const NS='http://www.w3.org/1998/Math/MathML';
const m=(s)=>'<math xmlns="'+NS+'" display="block">'+s+'</math>';
const mi=x=>'<mi>'+x+'</mi>',mn=x=>'<mn>'+x+'</mn>',mo=x=>'<mo>'+x+'</mo>';
const sub=(a,b)=>'<msub>'+mi(a)+mi(b)+'</msub>';
const frac=(a,b)=>'<mfrac><mrow>'+a+'</mrow><mrow>'+b+'</mrow></mfrac>';
const steps=[
 {name:'1 · Scope: QED and the effective crystal',eq:'(1)',title:'The starting models are different',math:m('<msub><mi>ℒ</mi><mi>QED</mi></msub>'+mo('=')+mo('−')+frac(mn('1'),mn('4'))+sub('F','μν')+'<msup><mi>F</mi><mrow><mi>μ</mi><mi>ν</mi></mrow></msup>'+mo('+')+'<mover><mi>ψ</mi><mo>¯</mo></mover><mo>(</mo><mi>i</mi><msup><mi>γ</mi><mi>μ</mi></msup><msub><mi>D</mi><mi>μ</mi></msub><mo>−</mo><mi>m</mi><mo>)</mo><mi>ψ</mi>'),spoken:'Equation one: the Q E D Lagrangian is background context. It does not derive the crystal Hamiltonian.',summary:'Feynman’s path-integral machinery motivates the method. QED gauge invariance does not determine a particular crystal’s multipoles.',details:'The cube is a visual placeholder for the effective lattice model. The next step begins with the thermal trace actually used for the material problem.',note:'Logical boundary: historical mathematical connection, not a direct QED-to-octupole derivation.',kind:'scope'},
 {name:'2 · Thermal trace and sampled backgrounds',eq:'(2)',title:'Represent the thermal quantum system',math:m(sub('Z','β')+mo('=')+'<mi>Tr</mi><msup><mi>e</mi><mrow><mo>−</mo><mi>β</mi><mi>H</mi></mrow></msup>'+mo('=')+'<msub><mo>∫</mo><mtext>periodic</mtext></msub><mi>𝒟φ</mi><msup><mi>e</mi><mrow><mo>−</mo>'+frac(sub('S','E'),mi('ℏ'))+'</mrow></msup>'),spoken:'Z sub beta equals the trace of e to the minus beta H, represented by an integral over periodic bosonic field configurations weighted by e to the minus S E divided by h bar.',summary:'The imaginary-time path integral represents a quantum thermal trace. Periodicity closes bosonic paths; it does not make the system classical.',details:'Faint copies represent possible local backgrounds. In the source model, classical Monte Carlo samples a slow Weiss-field distribution; quantum pseudospin fluctuations around each background remain in the calculation.',note:'The scattered marks are a schematic ensemble, not Monte Carlo output.',kind:'ensemble'},
 {name:'3 · Local multipoles and E_g phonons',eq:'§ IV',title:'Identify slow pseudospins and fast phonons',math:m('<msub><mi>τ</mi><mi>x</mi></msub><mo>,</mo><msub><mi>τ</mi><mi>z</mi></msub><mo>:</mo><mtext> quadrupoles</mtext><mspace width="1em"/><msub><mi>τ</mi><mi>y</mi></msub><mo>:</mo><mtext> octupole</mtext>'),spoken:'Tau x and tau z label quadrupoles. Tau y labels the octupole.',summary:'Two E_g coordinates form a degenerate phonon pair. The octupole is a property of the pseudospin background.',details:'The blue arrows show the two-dimensional mode-coordinate space. They are not arrows tracing physical circular atom motion. The green marks label local time-reversal-odd order.',note:'Fast phonon versus slow pseudospin is an approximation used by the model.',kind:'doublet'},
 {name:'4 · Hamiltonian',eq:'(3)',title:'Separate the pieces of the model',math:m(mi('H')+mo('=')+sub('H','sp')+mo('+')+sub('H','ph')+mo('+')+sub('H','sp−ph')),spoken:'H equals pseudospin Hamiltonian plus phonon Hamiltonian plus pseudospin-phonon interaction.',summary:'The effective Hamiltonian has a pseudospin sector, a phonon sector, and a symmetry-allowed interaction.',details:'The source’s microscopic assumptions, not the QED equation, specify these terms.',note:'The model is for selected non-Kramers doublet materials; this view is not a unit-cell reconstruction.',kind:'hamiltonian'},
 {name:'5 · Linear quadrupole vertex',eq:'(4)',title:'Couple E_g displacement to quadrupoles',math:m(sub('H','sp−ph')+mo('=')+mo('−')+mi('λ')+'<munder><mo>∑</mo><mi>i</mi></munder><munder><mo>∑</mo><mrow><mi>ℓ</mi><mo>=</mo><mi>x</mi><mo>,</mo><mi>z</mi></mrow></munder><mo>(</mo><msub><mi>b</mi><mrow><mi>i</mi><mi>ℓ</mi></mrow></msub><mo>+</mo><msubsup><mi>b</mi><mrow><mi>i</mi><mi>ℓ</mi></mrow><mo>†</mo></msubsup><mo>)</mo><msub><mi>τ</mi><mrow><mi>i</mi><mi>ℓ</mi></mrow></msub>'),spoken:'The interaction is minus lambda, summed over sites i and quadrupole coordinates ell equals x and z, times the phonon displacement operator times tau i ell.',summary:'The permitted linear vertex connects phonon displacement to τₓ and τ_z. There is no direct linear displacement–τᵧ vertex in this model.',details:'Olive links appear only between the E_g coordinates and quadrupolar response. Changing λ below adjusts their illustrative strength.',note:'This is the crucial distinction between quadrupolar coupling and indirect octupolar influence.',kind:'vertex'},
 {name:'6 · Integrate quantum fluctuations',eq:'§ V',title:'The second-order correlator changes the phonon kernel',math:m(sub('S','eff')+mo('=')+sub('S','ph')+mo('+')+'<mo>⟨</mo>'+sub('S','int')+'<mo>⟩</mo>'+mo('−')+frac(mn('1'),mn('2'))+'<mo>(</mo><mo>⟨</mo><msubsup><mi>S</mi><mi>int</mi><mn>2</mn></msubsup><mo>⟩</mo><mo>−</mo><msup><mrow><mo>⟨</mo>'+sub('S','int')+'<mo>⟩</mo></mrow><mn>2</mn></msup><mo>)</mo><mo>+</mo><mi>O</mi><mo>(</mo><msup><mi>λ</mi><mn>3</mn></msup><mo>)</mo>'),spoken:'The effective action is the phonon action plus the mean interaction, minus one half times the connected second-order interaction correlator, plus terms of order lambda cubed.',summary:'Two quadrupole vertices form a connected response. Octupolar order enters through the background-dependent quadrupolar correlator.',details:'The olive bridge illustrates a correlation, not a direct octupole-to-displacement coupling. Thermal averaging of local response follows the sampled backgrounds.',note:'The first-order term shifts equilibrium; the connected second-order term modifies the quadratic phonon kernel.',kind:'correlator'},
 {name:'7 · Inverse response and self-energy',eq:'(5)–(6)',title:'An antisymmetric mixing term splits the pair',math:m('<msub><mi>Σ</mi><mi>s</mi></msub><mo>(</mo><mi>z</mi><mo>;</mo><mi>h</mi><mo>)</mo><mo>=</mo>'+frac('<mn>4</mn><mi>S</mi><msup><mi>λ</mi><mn>2</mn></msup>','<msup><mi>z</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><msup><mi>h</mi><mn>2</mn></msup>')+'<mo>(</mo><mtable><mtr><mtd><mn>2</mn><mi>h</mi></mtd><mtd><mo>−</mo><mn>2</mn><mi>i</mi><mi>s</mi><mi>z</mi></mtd></mtr><mtr><mtd><mn>2</mn><mi>i</mi><mi>s</mi><mi>z</mi></mtd><mtd><mn>2</mn><mi>h</mi></mtd></mtr></mtable><mo>)</mo>'),spoken:'Sigma sub s of z and h equals four S lambda squared divided by z squared minus four h squared, times a two by two matrix. Diagonal entries are two h. Upper-right is minus two i s z. Lower-left is plus two i s z.',summary:'The self-energy has equal diagonal entries and frequency-dependent imaginary off-diagonal mixing. Reversing domain s reverses the mixing signs.',details:'The split spectral markers are illustrative. The exact peaks follow the poles of the inverse Green function, with damping and thermal averages required for a realistic spectrum.',note:'The plotted splitting and slider values are pedagogical, not a numerical fit to a candidate material.',kind:'kernel'},
 {name:'8 · Eigenvectors and splitting',eq:'(7), App. A',title:'Diagonalize the two-dimensional response',math:m('<msup><mi>Q</mi><mo>±</mo></msup><mo>=</mo>'+frac('<msub><mi>Q</mi><mi>x</mi></msub><mo>±</mo><mi>i</mi><msub><mi>Q</mi><mi>z</mi></msub>','<msqrt><mn>2</mn></msqrt>')),spoken:'Q plus or minus equals Q x plus or minus i times Q z, all divided by the square root of two.',summary:'The eigenvectors are complex combinations of two real E_g coordinates. Opposite domains reverse which branch has the higher frequency.',details:'The phase markers live in mode-coordinate space. The lattice points only pulse along a single fixed schematic direction; no atom is shown orbiting. The appendix gives a weak-coupling estimate for the branch separation.',note:'Pseudochirality here means a symmetry phase pattern. It does not mean ordinary circular atomic motion or physical angular momentum.',kind:'eigen'},
 {name:'9 · Crystal rotation and pseudo-angular momentum',eq:'§ VI',title:'Classify modes under a threefold rotation',math:m('<msubsup><mi>C</mi><mn>3</mn><mrow><mo>[</mo><mn>111</mn><mo>]</mo></mrow></msubsup><msup><mi>Q</mi><mo>±</mo></msup><mo>=</mo><msup><mi>e</mi><mrow><mo>±</mo><mi>i</mi><mn>2</mn><mi>π</mi><mo>/</mo><mn>3</mn></mrow></msup><msup><mi>Q</mi><mo>±</mo></msup>'),spoken:'A threefold rotation about the chosen cubic one-one-one axis multiplies Q plus and Q minus by opposite complex phase factors, e to plus or minus i two pi over three.',summary:'Opposite C₃ eigenvalues assign opposite crystal-rotation pseudo-angular momentum about [111].',details:'The diagonal line is the selected [111] axis. The axis illustrates a symmetry operation in the model basis, not physical rotation of atoms through time.',note:'The sign convention depends on the chosen diagonal and basis. Pseudo-angular momentum is a crystal quantum number.',kind:'rotation'},
 {name:'10 · Raman tensors and [111] frame',eq:'§ VII',title:'Rotate the Raman tensors into the optical frame',math:m('<msup><mi>R</mi><mo>′</mo></msup><mo>=</mo><mi>U</mi><mi>R</mi><msup><mi>U</mi><mi>𝖳</mi></msup><mspace width="1em"/><msup><mi>R</mi><mo>′</mo></msup><mo>(</mo><msup><mi>Q</mi><mo>±</mo></msup><mo>)</mo><mo>=</mo>'+frac('<msup><mi>R</mi><mo>′</mo></msup><mo>(</mo><msubsup><mi>E</mi><mi>g</mi><mi>a</mi></msubsup><mo>)</mo><mo>±</mo><mi>i</mi><msup><mi>R</mi><mo>′</mo></msup><mo>(</mo><msubsup><mi>E</mi><mi>g</mi><mi>b</mi></msubsup><mo>)</mo>','<msqrt><mn>2</mn></msqrt>')),spoken:'R prime equals U R U transpose. The rotated tensor for Q plus or minus is the rotated E g a tensor plus or minus i times the rotated E g b tensor, all divided by the square root of two.',summary:'Start with the two real E_g Raman tensors, rotate the coordinates to [111], then form the same complex combinations used for the mode eigenvectors.',details:'In the crystal axes the source writes R(E_g a) as diag(square root of three a, minus square root of three a, zero), and R(E_g b) as diag(minus a, minus a, two a). The coefficient a depends on frequency and separates into a⁺ and a⁻ when time reversal is broken.',note:'Rotating the tensor changes the optical coordinate frame; the diagonal line is the [111] propagation axis.',kind:'tensor'},
 {name:'11 · Helicity-resolved Raman readout',eq:'§ VII',title:'Separate the modes in polarization channels',math:m('<msup><mi>I</mi><mo>±</mo></msup><mo>∝</mo><msup><mrow><mo>|</mo><msubsup><mi>e</mi><mi>s</mi><mo>†</mo></msubsup><msup><mi>R</mi><mo>′</mo></msup><mo>(</mo><msup><mi>Q</mi><mo>±</mo></msup><mo>)</mo><msub><mi>e</mi><mi>i</mi></msub><mo>|</mo></mrow><mn>2</mn></msup>'),spoken:'Raman intensity for a mode is proportional to the squared magnitude of scattered-light polarization conjugate, times the rotated mode Raman tensor, times incident-light polarization.',summary:'With [111] backscattering, the model predicts zero ideal co-circular intensity and Q⁺ and Q⁻ in opposite cross-circular channels.',details:'Two colored spectral peaks represent the polarization-resolved measurement. The channel labels follow the source’s incident/scattered convention. A split spectrum by itself is insufficient because quadrupolar order can also lift E_g degeneracy.',note:'This is a proposed signal. Linewidth, domains, temperature dependence, and independent phase identification must be tested experimentally.',kind:'raman'},
 {name:'12 · Device outlook',eq:'§ VIII',title:'What a memory test would require',math:m('<mtext>write</mtext><mo>→</mo><mtext>retain</mtext><mo>→</mo><mtext>resolve domain</mtext><mo>→</mo><mtext>read</mtext>'),spoken:'A proposed memory would require writing a domain, retaining it, resolving it spatially, and reading it reliably.',summary:'Domain reversal could swap the frequency ordering of the pseudochiral modes, suggesting a possible optical bit readout.',details:'No memory cell or quantum transducer is demonstrated. Writing, retention, spatial resolution, error rates, noise, temperature, and coherent conversion remain separate experiments.',note:'The visualization ends where the theoretical result ends; its device scene is a research checklist.',kind:'outlook'}
];
const el=id=>document.getElementById(id),canvas=el('view'),ctx=canvas.getContext('2d');
document.querySelector('.model').hidden=false;
let index=0,playing=false,t=0,last=performance.now(),yaw=-.65,pitch=.40,zoom=1,drag=null;
steps.forEach((s,i)=>{let opt=document.createElement('option');opt.value=i;opt.textContent=s.name;el('steps').append(opt)});
function update(){
 const s=steps[index];el('heading').textContent=s.title;el('summary').textContent=s.summary;el('details').textContent=s.details;el('math').innerHTML=s.math;el('spoken').textContent=s.spoken;el('note').textContent=s.note;
 el('counter').textContent='Step '+(index+1)+' of '+steps.length;el('steps').value=index;el('prev').disabled=index===0;el('next').disabled=index===steps.length-1;el('sceneLabel').textContent=(s.eq.startsWith('(')?'Equation ':'Paper ')+s.eq+' · '+s.kind;
 el('view').setAttribute('aria-label',s.title+'. '+s.summary+' '+s.note);
 el('couplingVal').textContent=Number(el('coupling').value).toFixed(3);
 el('backgroundVal').textContent=Math.round(el('background').value*100)+'%';
 el('phaseVal').textContent=(t%(2*Math.PI)).toFixed(2)+' rad';
 const l=+el('coupling').value,o=+el('background').value,d=+el('domain').value;
 const estimate=8*l*l/(Math.abs(1-4*.28*.28));
 const which=d>0?'Q⁻':'Q⁺';
 redraw();
 el('readout').textContent=index<6?'Explore the local background, coupling, and phase. Values are dimensionless illustrative controls.':
  s.kind==='outlook'?'Candidate bit: domain '+(d>0?'+1':'−1')+'; optical readout would need experimental validation.':
  'Illustrative weak-coupling scale ΔΩ ≈ '+estimate.toFixed(3)+' Ω₀ at S = ½, h = 0.28 Ω₀; order slider scales the drawn contrast only. Domain '+(d>0?'+1':'−1')+' swaps the branch ordering; '+which+' is shown high.';
}
el('prev').onclick=()=>{if(index){index--;update()}};
el('next').onclick=()=>{if(index<steps.length-1){index++;update()}};
el('steps').onchange=e=>{index=+e.target.value;update()};
el('play').onclick=()=>{playing=!playing;el('play').textContent=playing?'Pause':'Play';last=performance.now();redraw()};
el('domain').onchange=update;el('coupling').oninput=update;el('background').oninput=update;
el('phase').oninput=e=>{t=+e.target.value;update()};
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.008;pitch=Math.max(-1.25,Math.min(1.25,drag[3]+(e.clientY-drag[1])*.008));redraw()}};
canvas.onpointerup=()=>drag=null;canvas.onpointercancel=()=>drag=null;
// Every way to turn the model by dragging also has a button.
const views={left:()=>{yaw-=.25},right:()=>{yaw+=.25},up:()=>{pitch=Math.min(1.25,pitch+.2)},down:()=>{pitch=Math.max(-1.25,pitch-.2)},closer:()=>{zoom=Math.min(2.2,zoom*1.2)},farther:()=>{zoom=Math.max(.55,zoom/1.2)}};
document.querySelectorAll('[data-view]').forEach(b=>{b.onclick=()=>{views[b.dataset.view]();redraw()}});
function resize(){let r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));ctx.setTransform(d,0,0,d,0,0);redraw()}
new ResizeObserver(resize).observe(canvas);
const blue='#1e4099',gold='#77723f',pink='#4f7d17',ink='#002069';
let queued=false;
function redraw(){if(!queued){queued=true;requestAnimationFrame(draw)}}
function project(p,w,h){
 const [x,y,z]=p,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const a=x*cy-z*sy,b=x*sy+z*cy,v=y*cp-b*sp,depth=y*sp+b*cp;
 const k=Math.min(w,h)*.25*zoom/(1+depth*.12);
 return [w*.48+a*k,h*.47-v*k,k,depth];
}
function line(a,b,color,width=1,alpha=1){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.globalAlpha=1}
function dot(p,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(p[0],p[1],r,0,7);ctx.fill()}
function label(txt,x,y,color=ink,size=14){ctx.font=size+'px "Atkinson Hyperlegible Next",Verdana,sans-serif';ctx.fillStyle=color;ctx.fillText(txt,x,y)}
function arrow(a,b,color,width=2){line(a,b,color,width);let th=Math.atan2(b[1]-a[1],b[0]-a[0]);line(b,[b[0]-10*Math.cos(th-.45),b[1]-10*Math.sin(th-.45)],color,width);line(b,[b[0]-10*Math.cos(th+.45),b[1]-10*Math.sin(th+.45)],color,width)}
function draw(now){
 queued=false;const dt=Math.min(.05,(now-last)/1000);last=now;
 if(playing){t=(t+dt*1.1)%(2*Math.PI);el('phase').value=t.toFixed(2);el('phaseVal').textContent=t.toFixed(2)+' rad'}
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 ctx.clearRect(0,0,w,h);const mode=steps[index].kind,domain=+el('domain').value,order=+el('background').value,lambda=+el('coupling').value;
 const P=p=>project(p,w,h);
 const box=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
 const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
 edges.forEach(([i,j])=>line(P(box[i]),P(box[j]),ink,1,.45));
 for(let z=-1;z<=1;z++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
  let p=[x*.73,y*.73,z*.73],phase=(x+y+z)*.9;
  let shift=(mode==='doublet'||mode==='vertex'||mode==='correlator'||mode==='kernel'||mode==='eigen'||mode==='rotation'||mode==='raman') ? .035*Math.cos(t+phase):0;
  // Each schematic site oscillates along one fixed local line: no circular atomic path.
  let pp=P([p[0]+shift,p[1],p[2]]);
  dot(pp,Math.max(2.2,3.6*zoom/(1+pp[3]*.1)),x===0&&y===0&&z===0?gold:ink);
  if(mode==='ensemble'||mode==='doublet'||mode==='hamiltonian'||mode==='outlook'){
    const coherence=mode==='ensemble'?order:(mode==='outlook'?1:order*.8),pol=(Math.sin(x*12.4+y*6.7+z*10.9)>1-2*coherence)?domain:-domain;
    let dx=8*pol,dy=-7*pol;line([pp[0]-dx*.5,pp[1]-dy*.5],[pp[0]+dx*.5,pp[1]+dy*.5],pol>0?pink:'#5b6b94',2,0.4+coherence*.5);
  }
 }
 const center=P([0,0,0]),xend=P([1.25,0,0]),zend=P([0,0,1.25]),diag=P([1.2,1.2,1.2]);
 if(mode==='doublet'||mode==='vertex'||mode==='correlator'||mode==='kernel'||mode==='eigen'||mode==='rotation'||mode==='raman'){
  arrow(center,xend,blue,3);arrow(center,zend,blue,3);label('Qₓ',xend[0]+7,xend[1]-7,blue);label('Qz',zend[0]+7,zend[1]-7,blue);
 }
 if(mode==='vertex'||mode==='correlator'){
  const a=P([-.5,.55,.4]),b=P([.5,.55,-.4]);line(a,b,gold,1.5+lambda*12,.65);dot(a,5,gold);dot(b,5,gold);label(mode==='vertex'?'λ · quadrupole vertex':'connected ⟨ττ⟩',Math.max(16,center[0]-90),Math.max(40,center[1]-110),gold,13)
 }
 if(mode==='kernel'||mode==='eigen'||mode==='rotation'){
  const rr=45+lambda*95,cx=center[0],cy=center[1]-110;
  // Circle represents a phase relation in the abstract two-coordinate basis.
  ctx.beginPath();ctx.ellipse(cx,cy,rr,rr*.45,0,0,7);ctx.strokeStyle=pink;ctx.lineWidth=1;ctx.stroke();
  let px=cx+rr*Math.cos(t),py=cy+rr*.45*Math.sin(t)*domain;dot([px,py],6,pink);
  label('mode-space phase',cx-66,cy-rr*.45-13,pink,13);
 }
 if(mode==='rotation'||mode==='tensor'||mode==='raman'){
  arrow(center,diag,gold,2);label('[111] optical / C₃ axis',diag[0]+6,diag[1]-5,gold,13);
 }
 if(mode==='raman'){
  let sx=14,sy=36,width=Math.min(200,w*.4);
  ctx.fillStyle='#fffdf7';ctx.fillRect(sx-12,sy-34,width+25,157);ctx.strokeStyle=ink;ctx.strokeRect(sx-12,sy-34,width+25,157);
  label('Raman cross-circular',sx,sy-12,ink,13);
  const split=lambda*300*order;const heights=[56,72];
  [0,1].forEach((i)=>{let X=sx+width*.5+(i?domain*split:-domain*split),col=i?pink:blue;line([X,sy+80],[X,sy+80-heights[i]],col,5);label(i?'σ⁻ → σ⁺':'σ⁺ → σ⁻',X-37,sy+105,col,11)});
 }
 if(mode==='outlook'){label('write   →   retain   →   read?',Math.max(25,center[0]-120),Math.max(40,center[1]-105),gold,16)}
 if(mode==='scope'){label('QED context',Math.max(20,center[0]-55),Math.max(40,center[1]-90),gold,16)}
 if(mode==='ensemble'){label('sampled slow backgrounds',Math.max(20,center[0]-110),Math.max(40,center[1]-95),pink,15)}
 if(mode==='hamiltonian'){label('Hsp + Hph + Hsp−ph',Math.max(20,center[0]-90),Math.max(40,center[1]-90),gold,15)}
 if(playing)redraw();
}
update();resize();document.fonts.ready.then(redraw);
})();
