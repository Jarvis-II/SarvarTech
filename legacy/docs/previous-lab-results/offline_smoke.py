from playwright.sync_api import sync_playwright
from browser_fixture import mount, ROOT
import json
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for name in ['home','catalog','product','cart','checkout','favorites','compare','orders','about','contact','lab','dom']:
  page,errors=mount(browser,name,query='?id=1' if name=='product' else '')
  result={'page':name,'h1':page.locator('h1').all_text_contents(),'cards':page.locator('.card').count(),'errors':errors}
  results.append(result);print(result)
  if name in ['home','catalog','lab']:
   page.screenshot(path=str(ROOT/f'screenshots/{name}-initial.png'),full_page=True)
  page.close()
 browser.close()
(ROOT/'tests/smoke-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
assert all(not row['errors'] and row['h1'] for row in results)
