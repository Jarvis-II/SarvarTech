from pathlib import Path
from playwright.sync_api import sync_playwright
import json
from datetime import date,timedelta
from urllib.parse import urlparse,parse_qs
root=Path.cwd(); data=json.loads((root/'db.json').read_text())['products']; orders=[]; errors=[]
def respond(url,method,body):
 url=urlparse(url); path=url.path; q=parse_qs(url.query); body=body or {}; status=200
 if path.endswith('/health'): result={'db':'connected','status':'ok'}
 elif path=='/api/products' and method=='GET':
  result=[p for p in data if q.get('search',[''])[0].lower() in p['name'].lower() and (not q.get('category') or p['category']==q['category'][0]) and p['price']<=int(q.get('maxPrice',[2147483647])[0])];sort=q.get('sort',[''])[0]
  if sort: result.sort(key=lambda p:p[sort.lstrip('-')],reverse=sort.startswith('-'))
  offset=int(q.get('offset',[0])[0]);result=result[offset:offset+int(q.get('limit',[20])[0])]
 elif path=='/api/products' and method=='POST':
  result=dict(body,id=max(p['id'] for p in data)+1,specs={},description={},color='—',featured=False);data.append(result);status=201
 elif path.startswith('/api/products/'):
  i=int(path.split('/')[-1]);p=next(p for p in data if p['id']==i)
  if method=='PUT':p.update(body);result=p
  elif method=='DELETE':data.remove(p);return {"status":204,"data":None}
  else:result=p
 elif path=='/api/orders/checkout':
  rows=[]
  for item in body['items']:
   p=next(p for p in data if p['id']==item['id']);r=dict(id=len(orders)+1,product_id=p['id'],product_snapshot=p['name'],product_name=p['name'],unit_price=p['price'],quantity=item['qty'],kind='retail',status='new',**body['customer']);orders.append(r);rows.append(r)
  total=sum(r['unit_price']*r['quantity'] for r in rows);shipping=2500 if 0<total<150000 else 0;result=dict(orders=rows,reference=body['reference'],total=total+shipping,shipping=shipping);status=201
 elif path=='/api/orders' and method=='POST':
  p=next(p for p in data if p['id']==body['product_id']);result=dict(body,id=len(orders)+1,status='new',kind='bulk',product_name=p['name']);orders.append(result);status=201
 elif path=='/api/orders':result=[o for o in orders if not q.get('status') or o['status']==q['status'][0]]
 elif path.startswith('/api/orders/'):
  result=next(o for o in orders if o['id']==int(path.split('/')[-1]));result.update(body)
 else: status=404;result={'error':'unknown'}
 return {"status":status,"data":result}
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox']);page=browser.new_page(viewport={'width':1280,'height':900});page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.expose_function('mockApi',respond)
 storage={}
 def goto(name):
  global storage
  if page.locator('body').count() and page.evaluate('typeof TEST_STORAGE !== "undefined"'): storage=page.evaluate('TEST_STORAGE')
  page.set_content('<!doctype html><html><body data-page="'+({'index':'home'}.get(name.split('.')[0],name.split('.')[0]))+'"><div id="root"></div></body></html>')
  page.evaluate("({storage,name})=>{window.TEST_STORAGE=storage;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>TEST_STORAGE[k]??null,setItem:(k,v)=>TEST_STORAGE[k]=String(v),removeItem:k=>delete TEST_STORAGE[k]}});window.TEST_LOCATION=new URL('http://localhost:3000/'+name);window.TEST_ENTRY='main.js';window.fetch=async(url,opt={})=>{let d=await mockApi(String(url),opt.method||'GET',opt.body?JSON.parse(opt.body):null);return d.status===204?new Response(null,{status:204}):Response.json(d.data,{status:d.status});};}",{'storage':storage,'name':name})
  page.add_script_tag(content=(root/'site/assets/vendor/react-runtime.js').read_text());page.add_script_tag(content=(root/'tests/qa-bundle.js').read_text());page.wait_for_timeout(500)
 goto('catalog.html');page.locator('#language').select_option('ru');page.wait_for_timeout(300);assert page.locator('.product-grid .card').count()==6
 page.get_by_role('button',name='Далее →').click();page.wait_for_timeout(300);assert page.locator('.product-grid .card').count()==6
 page.locator('#product-search').fill('Sarvar Phone');page.wait_for_timeout(300);assert page.locator('.product-grid .card').count()==2
 page.locator('#product-search').fill('');page.locator('#sort').select_option('priceHigh');page.wait_for_timeout(300);assert 'Workspace Pro 16' in page.locator('.product-grid .card').first.inner_text()
 page.locator('#bulk-product').select_option('1');page.locator('#bulk-name').fill('Test User');page.locator('#bulk-email').fill('test@example.test');page.locator('#bulk-phone').fill('+7 701 123 4567');page.locator('#bulk-volume').fill('10');page.locator('#bulk-date').fill((date.today()+timedelta(days=10)).isoformat());page.locator('.contact-form input[name=consent]').check();page.locator('.contact-form button[type=submit]').click();page.wait_for_timeout(400);assert len(orders)==1, page.locator('.contact-form').inner_text()
 goto('manager.html');page.locator('#manager-name').fill('Test Mouse');page.locator('#manager-price').fill('100');page.locator('.lab6-manager form button[type=submit]').click();page.wait_for_timeout(400);assert any(p['name']=='Test Mouse' for p in data)
 tr=page.locator('tr').filter(has_text='Test Mouse');tr.get_by_role('button',name='Изменить').click();page.locator('#manager-price').fill('150');page.locator('.lab6-manager form button[type=submit]').click();page.wait_for_timeout(400);assert next(p for p in data if p['name']=='Test Mouse')['price']==150
 tr.get_by_role('button',name='Удалить').click();page.wait_for_timeout(400);assert not any(p['name']=='Test Mouse' for p in data)
 page.locator('tbody tr select').select_option('processing');page.wait_for_timeout(350);assert orders[0]['status']=='processing'
 goto('catalog.html');page.locator('.product-grid .card button[data-add]').first.click();goto('checkout.html');page.locator('#customer-name').fill('Test Buyer');page.locator('#customer-email').fill('buyer@example.test');page.locator('#customer-phone').fill('+77011234567');page.locator('#customer-city').fill('Astana');page.locator('#customer-address').fill('Test street 1');page.locator('#customer-date').fill((date.today()+timedelta(days=10)).isoformat());page.locator('#checkout-form input[name=consent]').check();page.locator('#checkout-form button[type=submit]').click();page.wait_for_timeout(400);assert len(orders)==2, page.locator('main').inner_text();assert 'Сохранено в PostgreSQL' in page.locator('main').inner_text()
 goto('orders.html');assert 'Сохранено в PostgreSQL' in page.locator('main').inner_text();assert not errors,errors
 print('UI mock smoke passed: catalog search/sort/pagination, bulk inquiry, CRUD manager, PATCH, retail checkout/history; no browser JS errors.');browser.close()

