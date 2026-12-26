#!/usr/bin/env python3
"""Inspect source-derived tagging and export each Formula's associated MathML.
Requires pypdf. Does not certify semantic correctness or screen-reader support.
"""
import json, hashlib, re, xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter
from pypdf import PdfReader
base=Path(__file__).resolve().parent
pdf=base/'Quantum_Multipolar_Magnetism.pdf'
r=PdfReader(pdf);root=r.trailer['/Root'];tree=root['/StructTreeRoot']
elements=[]
def walk(x):
 if isinstance(x,list):
  for a in x:walk(a)
  return
 if not hasattr(x,'get_object'):return
 x=x.get_object()
 if not isinstance(x,dict):return
 if '/S' in x:elements.append(x)
 if '/K' in x:walk(x['/K'])
walk(tree)
counts=Counter(str(e['/S']) for e in elements)
formulas=[e for e in elements if e['/S']=='/Formula']
math_dir=base/'MathML';math_dir.mkdir(exist_ok=True)
for old_mathml in math_dir.glob("formula-*.mathml"):
 old_mathml.unlink()
formula_details=[]
for i,f in enumerate(formulas,1):
 assert '/AF' in f, f'Missing Formula association: {i}'
 files=[]
 for a in f['/AF']:
  spec=a.get_object();stream=spec['/EF']['/F'].get_object();data=stream.get_data()
  assert spec['/AFRelationship']=='/Supplement'
  assert stream['/Subtype']=='/application/mathml+xml'
  doc=ET.fromstring(data)
  assert doc.tag=='{http://www.w3.org/1998/Math/MathML}math'
  assert list(doc), f'Empty MathML for formula {i}'
  name=f'formula-{i:02}.mathml';(math_dir/name).write_bytes(data)
  files.append(name)
 assert any(e.get('/S')=='/math' for e in (c.get_object() for c in f['/K'] if hasattr(c,'get_object'))), 'Missing MathML subtree'
 formula_details.append({'index':i,'files':files,'class':str(f.get('/C',''))})
figures=[e for e in elements if e['/S']=='/Figure']
assert len(figures)==1 and all(e.get('/Alt') for e in figures)
tables=[e for e in elements if e['/S']=='/Table'];assert len(tables)==1
assert counts['/TR']==7 and counts['/TH']==10 and counts['/TD']==18
header_scopes=[str(e.get('/C')) for e in elements if e['/S']=='/TH']
assert header_scopes.count('/TH-row')==6 and header_scopes.count('/TH-col')==3
assert any('TH-both' in a for a in header_scopes)
assert root['/Lang']=='en-US'
assert root['/ViewerPreferences']['/DisplayDocTitle']
assert root['/MarkInfo']['/Marked']
xml=ET.fromstring(root['/Metadata'].get_data())
assert xml.find('.//{http://www.aiim.org/pdfua/ns/id/}part').text=='2'
assert xml.find('.//{http://www.aiim.org/pdfua/ns/id/}rev').text=='2024'
validation=ET.parse(base/'Validation_PDFUA2.xml')
report=validation.find('.//validationReport')
assert report is not None and report.get('isCompliant')=='true'
# The report names the veraPDF release that wrote it.
release=validation.find(".//buildInformation/releaseDetails[@id='core']")
assert release is not None and release.get('version'), 'veraPDF version missing from its report'

# Documentary supplements must remain byte-exact after compilation.
supplements={}
for item in root.get('/AF',[]):
 spec=item.get_object();name=str(spec.get('/UF',spec.get('/F','')))
 if name in ['Octupolar_Phonons_Explained.mp4','Transcript.txt','Captions.vtt','Mathematics.xml']:
  data=spec['/EF']['/F'].get_data()
  assert data==(base/'Animation'/name).read_bytes(), f'Attachment mismatch: {name}'
  assert spec['/AFRelationship']=='/Supplement'
  supplements[name]={'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
assert len(supplements)==4

result={
 'pdf_sha256':hashlib.sha256(pdf.read_bytes()).hexdigest(),
 'source_sha256':hashlib.sha256((base/'Quantum_Multipolar_Magnetism.tex').read_bytes()).hexdigest(),
 'supplementary_files':supplements,
 'pages':len(r.pages),'pdf_version':r.pdf_header,'language':str(root['/Lang']),
 'validator': f"veraPDF {release.get('version')}, PDF/UA-2 + Tagged PDF validation profile",
 'automated_profile_pass':True,'validator_details':report.find('details').attrib,
 'formula_count':len(formulas), 'formula_with_mathml_file':len(formula_details),
 'mathml_subtrees':counts['/math'], 'formula_details':formula_details,
 'figures_with_alt':len(figures), 'table_rows_including_header':7,
 'table_columns':4,'table_comparison_columns':3,'table_property_rows':6,
 'table_header_cells':10,'table_data_cells':18,'header_scopes':header_scopes,
 'structure_counts':dict(counts),
 'manual_assistive_technology_test':'NOT PERFORMED. Needed in the intended PDF reader.',
 'certification':'No independent conformance certification is asserted.'
}
(base/'Accessibility_checks.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k not in ['formula_details','structure_counts','header_scopes']},indent=2))
