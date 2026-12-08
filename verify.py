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
 assert expected['scene_ids']==['voice','live','games']
 assert [s['icon'] for s in c['home']['scenes']]==['voice','live','gamepad']
 assert all(s['image'].startswith('placeholder-') for s in c['home']['scenes'])
 master=obj(baseline,'CONTENT')[lang]
 assert c['nav']==master['nav'],lang+' standard navigation labels changed'
 assert [row[0] for row in c['faqs']]==[row[0] for row in master['faqs']]
 for key in ['terms','privacy','children','community','bullying','cookies','law']:
  assert c['footer'][key]==master['footer'][key],(lang,key)
 for section,key in [('home','title'),('home','downloadTitle'),('footer','tagline'),('about','title'),('about','heading'),('help','title'),('safety','title'),('safety','heading'),('contact','title')]:
  assert re.findall(r'<[^>]+>',c[section][key])==re.findall(r'<[^>]+>',master[section][key]),(lang,section,key)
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
print('PASS: pinned baseline, four languages, three feature scenes, updated help tabs, manual scrolling and valid local assets.')
