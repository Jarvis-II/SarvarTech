from playwright.sync_api import sync_playwright
from browser_fixture import mount, ROOT
import json, re
reports=[]

def report(name, passed, details=None):
    record={'test':name,'passed':bool(passed),'details':details}
    reports.append(record);print(('PASS ' if passed else 'FAIL ')+name,details or '')

def storage(key,value):return {'sarvar-studio-v1:'+key:json.dumps(value)}

def ready_shot(page, filename, full=True):
    page.emulate_media(reduced_motion='reduce')
    page.evaluate("document.querySelectorAll('img').forEach(i => i.loading='eager')")
    page.wait_for_timeout(180)
    page.screenshot(path=str(ROOT/'screenshots'/filename),full_page=full,animations='disabled')

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page,errors=mount(browser,'catalog')
 report('React actually loaded',page.evaluate('window.React.version')=='18.2.0')
 report('Twelve fetched products',page.locator('.card').count()==12)
 page.locator('#product-search').fill('phone')
 report('Controlled search returns two phones',page.locator('.card').count()==2)
 page.locator('#product-search').fill('xyz missing')
 report('Empty search state',page.locator('.card').count()==0 and page.locator('.empty-state').count()==1)
 page.locator('.empty-state button').click()
 page.locator('#sort').select_option('priceLow')
 report('Ascending sort',page.locator('.card').first.get_attribute('data-product')=='12')
 for lang,title in [('ru','Каталог.'),('en','Catalog.'),('kk','Каталог.')]:
  page.locator('#language').select_option(lang)
  report('Language '+lang,page.locator('html').get_attribute('lang')==lang and page.locator('h1').inner_text()==title)
 page.locator('.theme-button').click()
 report('Dark theme',page.locator('html').get_attribute('data-theme')=='dark')
 page.locator('.theme-button').click()
 page.locator('[data-add="1"]').click()
 page.locator('[data-add="1"]').click()
 current=json.loads(page.evaluate("localStorage.getItem('sarvar-studio-v1:cart')"))
 report('Cart count and persistence',current==[{'id':1,'qty':2}],current)
 page.locator('.card[data-product="1"] .card-tools button').first.click()
 report('Favorite state',json.loads(page.evaluate("localStorage.getItem('sarvar-studio-v1:favorites')"))==[1])
 for id in [1,2,3,4]:page.locator(f'.card[data-product="{id}"] .card-tools button').nth(1).click()
 report('Compare limited to three',len(json.loads(page.evaluate("localStorage.getItem('sarvar-studio-v1:compare')")))==3)
 report('No catalog exceptions',not errors,errors)
 page.close()

 # Browser geometry and real screenshots. Transport is mocked, layout is not.
 geometry=[]
 for width in [375,768,1280]:
  page,errors=mount(browser,'catalog',width=width)
  data=page.evaluate('''() => {
   const grid=document.querySelector('.product-grid'), card=document.querySelector('.card:not(.card--featured)');
   const c=getComputedStyle(card), box=card.getBoundingClientRect();
   const catalog=document.querySelector('#catalog').getBoundingClientRect(), aside=document.querySelector('#delivery').getBoundingClientRect();
   return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    header:getComputedStyle(document.querySelector('.header-inner')).flexDirection,
    aside:aside.x>catalog.right-1?'right':'below', featured:getComputedStyle(document.querySelector('.card--featured')).gridColumn,
    card:{width:box.width,padding:c.padding,border:c.borderWidth,margin:c.margin,boxSizing:c.boxSizing,contentWidth:box.width-2*parseFloat(c.paddingLeft)-2*parseFloat(c.borderLeftWidth)}};
  }''')
  geometry.append(data)
  report(f'Catalog {width}px no horizontal overflow',data['scrollWidth']<=width,data)
  report(f'Catalog {width}px delivery position',data['aside']==('right' if width>=1024 else 'below'))
  ready_shot(page,f'catalog-{width}.png')
  page.close()
 (ROOT/'tests/layout-measurements.json').write_text(json.dumps(geometry,ensure_ascii=False,indent=2))

 for name in ['home','cart','checkout','favorites','compare','orders','about','contact','lab','product','dom']:
  for width in [375,1280]:
   initial={**storage('cart',[{'id':1,'qty':1},{'id':3,'qty':1}]),**storage('favorites',[1,2]),**storage('compare',[1,2])}
   page,errors=mount(browser,name,width=width,storage=initial,query='?id=1' if name=='product' else '')
   overflow=page.evaluate('document.documentElement.scrollWidth > innerWidth')
   report(f'{name} {width}px renders without overflow',not errors and not overflow,errors or None)
   if (name,width) in [('home',1280),('home',375),('cart',1280),('checkout',1280),('lab',1280),('product',375)]:ready_shot(page,f'{name}-{width}.png')
   page.close()

 page,errors=mount(browser,'cart',storage=storage('cart',[{'id':3,'qty':1}]))
 text=page.locator('.summary').inner_text().replace(',','').replace(' ','').replace('\u00a0','')
 report('Shipping below threshold included','122400' in text,text)
 page.locator('.quantity button').nth(1).click()
 report('Quantity increases and totals recalculate',page.locator('.quantity output').inner_text()=='2')
 page.locator('.cart-item-end button').click()
 report('Remove last item gives empty state',page.locator('.empty-state').count()==1)
 page.close()

 page,errors=mount(browser,'contact')
 page.locator('#bulk-name').fill('Sample Team')
 page.locator('#bulk-email').fill('incorrect')
 page.locator('#bulk-phone').fill('+7 700 123 45 67')
 page.locator('#bulk-volume').fill('5')
 report('Email HTML5 type validation',not page.locator('#bulk-email').evaluate('(e) => e.checkValidity()'))
 report('Number minimum ten validation',not page.locator('#bulk-volume').evaluate('(e) => e.checkValidity()'))
 report('Phone native pattern accepts +7',page.locator('#bulk-phone').evaluate('(e) => e.checkValidity()'),page.locator('#bulk-phone').get_attribute('pattern'))
 page.locator('#bulk-email').fill('qa@example.com')
 page.locator('#bulk-volume').fill('10')
 page.locator('#bulk-date').fill('2027-12-20')
 page.locator('input[name="consent"]').check()
 report('Valid bulk form accepted by browser',page.locator('form').evaluate('(e) => e.checkValidity()'))
 page.close()

 for scenario,expected in [('accepted','accepted'),('network','pending'),('http522','pending'),('activation','activation'),('false','pending')]:
  page,errors=mount(browser,'checkout',storage=storage('cart',[{'id':1,'qty':1},{'id':3,'qty':2}]),email=scenario)
  for field,value in {'name':'Test Customer','email':'qa@example.com','phone':'+7 700 123 45 67','city':'Astana','address':'Test address 1','date':'2027-12-20'}.items():page.locator('#customer-'+field).fill(value)
  page.locator('input[name="consent"]').check()
  valid=page.locator('#checkout-form').evaluate('(e)=>e.checkValidity()')
  report(f'Checkout valid before {scenario}',valid)
  page.locator('#checkout-form button[type="submit"]').click()
  page.wait_for_timeout(160)
  saved=page.evaluate("JSON.parse(localStorage.getItem('sarvar-studio-v1:orders')||'[]')")
  requests=page.evaluate('TEST_REQUESTS')
  report(f'Email fixture {scenario}: truthful status',bool(saved) and saved[0]['status']==expected,saved[0]['status'] if saved else 'no order')
  report(f'Email fixture {scenario}: includes cart and receiver path',bool(requests) and 'Sarvar Phone Pro × 1' in requests[0]['message'] and 'Sound Studio × 2' in requests[0]['message'] and requests[0]['email']=='qa@example.com')
  remain=page.evaluate("JSON.parse(localStorage.getItem('sarvar-studio-v1:cart')||'[]')")
  report(f'Email fixture {scenario}: cart lifecycle',len(remain)==(0 if expected=='accepted' else 2))
  report(f'Email fixture {scenario}: no JS exceptions',not errors,errors)
  if scenario=='http522':ready_shot(page,'email-unconfirmed.png')
  page.close()

 page,errors=mount(browser,'lab')
 report('Box model border-box 220px',page.locator('.box-demo').bounding_box()['width']==220)
 page.locator('.box-lab input').uncheck()
 report('Box model content-box 256px',page.locator('.box-demo').bounding_box()['width']==256)
 page.close()
 page,errors=mount(browser,'home')
 page.locator('.chat-toggle').click()
 page.locator('#chat-input').fill('ноутбук')
 page.locator('.chat-form button').click()
 report('Offline chatbot suggests laptops','Airbook' in page.locator('.bot-message').last.inner_text())
 page.keyboard.press('Escape')
 report('Chat closes with Escape',page.locator('.chat-panel').count()==0)
 page.close()
 page,errors=mount(browser,'catalog',data_failure=True)
 report('Fetch failure visible, not blank',page.locator('.notice-error').count()==1 and page.locator('h1').count()==1)
 page.close()
 page,errors=mount(browser,'dom')
 report('DOM version creates twelve articles',page.locator('article.card').count()==12)
 page.locator('article.card button').first.click()
 report('DOM version updates shared cart',page.locator('#cart-count').inner_text()=='1')
 page.close()
 page,errors=mount(browser,'dom',data_failure=True)
 report('DOM version displays fetch error','404' in page.locator('#dom-status').inner_text())
 page.close()
 browser.close()
(ROOT/'tests/functional-results.json').write_text(json.dumps({'method':'Chromium: real React UI; mocked JSON/email transport; no actual email sent.','results':reports},ensure_ascii=False,indent=2))
failed=[r for r in reports if not r['passed']]
print('RESULT:',len(reports),'checks,',len(failed),'failures')
if failed:raise SystemExit(1)
