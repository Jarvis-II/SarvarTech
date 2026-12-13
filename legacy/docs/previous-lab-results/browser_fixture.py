"""Offline Chromium fixture: real components/DOM, mocked data and mail transport.
No emails are sent. Browser navigation is restricted in the build environment.
"""
from pathlib import Path
import base64,json,re
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'site/assets'
PRODUCTS=json.loads((ASSETS/'data/products.json').read_text())
ART={str(p.relative_to(ROOT/'site')).replace('\\','/'):'data:image/svg+xml;base64,'+base64.b64encode(p.read_bytes()).decode() for p in (ASSETS/'images').glob('*.svg')}
CSS='\n'.join(p.read_text() for p in [ASSETS/'css/base.css',ASSETS/'css/layout.css'])

def mount(browser, name='home', width=1280, storage=None, query='', email='accepted', data_failure=False):
    page=browser.new_page(viewport={'width':width,'height':1000},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    if name=='dom':
        html=(ROOT/'site/dom.html').read_text()
        html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
        html=re.sub(r'<link\b[^>]*>','',html)
        html=html.replace('</head>','<style>'+CSS+'</style></head>')
    else:
        html=f'<!DOCTYPE html><html lang="kk"><head><style>{CSS}</style></head><body data-page="{name}"><div id="root"></div></body></html>'
    page.set_content(html)
    args={'data':PRODUCTS,'art':ART,'storage':storage or {},'name':name,'query':query,'email':email,'fail':data_failure}
    page.evaluate('''(args) => {
        const values = {...args.storage};
        Object.defineProperty(window, 'localStorage', {configurable: true, value: {
            getItem: key => values[key] ?? null,
            setItem: (key, value) => { values[key] = String(value); },
            removeItem: key => { delete values[key]; },
            clear: () => { for (const key of Object.keys(values)) delete values[key]; },
        }});
        window.TEST_STORAGE = values;
        window.TEST_LOCATION = new URL('https://example.test/' + args.name + '.html' + args.query);
        window.TEST_ENTRY = args.name === 'dom' ? 'dom.js' : 'main.js';
        window.TEST_EMAIL = args.email;
        window.TEST_REQUESTS = [];
        window.fetch = async (url, options = {}) => {
            if (String(url).includes('formsubmit.co')) {
                window.TEST_REQUESTS.push(Object.fromEntries(options.body.entries()));
                if (window.TEST_EMAIL === 'network') throw new TypeError('Failed to fetch');
                if (window.TEST_EMAIL === 'http522') return new Response('Origin timeout', {status: 522});
                if (window.TEST_EMAIL === 'activation') return Response.json({success: false, message: 'This form needs Activation.'});
                if (window.TEST_EMAIL === 'false') return Response.json({success: false, message: 'Request not accepted'});
                return Response.json({success:'true', message:'Email sent successfully'});
            }
            if (args.fail) return new Response('Not found',{status:404});
            return Response.json(args.data);
        };
        function replaceArt() {
            for (const image of document.querySelectorAll('img')) {
                const original = image.getAttribute('src');
                if (args.art[original]) image.setAttribute('src', args.art[original]);
            }
        }
        new MutationObserver(replaceArt).observe(document.documentElement, {subtree: true, childList: true, attributes: true, attributeFilter: ['src']});
        replaceArt();
    }''',args)
    page.add_script_tag(content=(ASSETS/'vendor/react-runtime.js').read_text())
    page.add_script_tag(content=(ROOT/'tests/qa-bundle.js').read_text())
    page.wait_for_timeout(250)
    return page,errors
