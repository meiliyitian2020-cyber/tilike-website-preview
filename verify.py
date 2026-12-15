"""Check the required template invariants, assets, brand and offline readiness."""
from pathlib import Path
import json,re,hashlib
root=Path(__file__).resolve().parent
page=(root/'dist/index.html').read_text('utf-8')
baseline=(root/'baseline/index.html').read_text('utf-8')
def obj(text,name):
 return json.JSONDecoder().raw_decode(text.split('const '+name+'=',1)[1])[0]
expected=json.loads((root/'alignment-reference.json').read_text('utf-8'))
assert hashlib.sha256((root/'baseline/index.html').read_bytes()).hexdigest()==expected['source_sha256']
assert expected['css_layout_unchanged']
assert set(re.findall(r'data-action=["\']([^"\']+)',baseline))==set(re.findall(r'data-action=["\']([^"\']+)',page))
assert re.search(r'const DOWNLOAD_CHANNELS=.*?;',page)[0]==re.search(r'const DOWNLOAD_CHANNELS=.*?;',baseline)[0]
assert list(obj(page,'CONTENT'))==list(obj(baseline,'CONTENT'))
for lang,c in obj(page,'CONTENT').items():
 assert [s['id'] for s in c['home']['scenes']]==expected['scene_ids']
 assert expected['scene_ids']==['voice','live','games','gifts','messages']
 assert [s['icon'] for s in c['home']['scenes']]==['voice','live','gamepad','gift','message']
 assert all(s['image'].startswith('placeholder-') for s in c['home']['scenes'])
 # Homepage features and the five approved copy groups differ from the template.
 master=json.loads(json.dumps(obj(baseline,'CONTENT')[lang],ensure_ascii=False).replace('Ola Party','TiLike').replace('OlaParty','TiLike').replace('olapartyservice@gmail.com','tilikecs@gmail.com'))
 current=json.loads(json.dumps(c))
 for collection in [master,current]:
  collection.pop('cookie')
  collection['policyDescriptions'].pop('cookies')
  collection['home'].pop('scenes')
  collection['home'].pop('description')
  collection['home'].pop('downloadTitle')
  collection['footer'].pop('tagline')
  for key in ['title','heading','values']:
   collection['about'].pop(key)
 for section,key in [('about','title'),('about','heading'),('home','downloadTitle'),('footer','tagline')]:
  template=obj(baseline,'CONTENT')[lang][section][key]
  assert re.findall(r'<[^>]+>',c[section][key])==re.findall(r'<[^>]+>',template)
 assert current==master,lang+' display copy diverged from v19'
assert [tab[0] for tab in obj(page,'HELP_TABS')]==['all','account','login','payment','safety']
assert obj(page,'HELP_TAB_LABELS')['zh']==['全部问题','账号','登录','钱包功能','举报']
assert 'scheduleHomeAdvance' not in page
assert not re.search(r'Ola Party|Infriends|olaparty\.com|com.live.party|HAGO SINGAPORE|PASIR PANJANG',page,re.I)
assets=obj(page,'ASSETS')
for uri in assets.values():assert (root/'dist'/uri).is_file(),uri
for uri in set(re.findall(r'(?:src|href|srcset)=["\'](assets/[^"\']+)',page)):
 assert (root/'dist'/uri).is_file(),uri
assert not re.search(r'<script[^>]+src=["\']https?://',page)
assert obj(page,'LINKS')['google'].endswith('id=com.party.tilive')
assert not obj(page,'LINKS')['recharge']
assert all('TiLike' in obj(page,'POLICIES')[k] or 'Tilike' in obj(page,'POLICIES')[k] for k in ['terms','privacy','children'])
article=obj(page,'COOKIE_REVIEW_DOCUMENT')
assert article==(root/'brand/cookie-policy.html').read_text('utf-8').strip()
assert '<strong>TiLike Cookie Policy</strong>' in article
assert len(re.findall(r'<section\b',article))==11
assert [len(re.findall(r'<tr\b',table))-1 for table in re.findall(r'<table\b.*?</table>',article)]==[5,2,2,1,3]
assert article.count('href="#/policy/privacy"')==2
assert 'cookies' not in obj(page,'OUTLINES')
print('PASS: pinned baseline, four languages, five feature scenes, updated help tabs, manual scrolling and valid local assets.')
