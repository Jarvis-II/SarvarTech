// Source: src/dom.js
import { dictionaries } from './lib/i18n.js';
import { readStorage, writeStorage } from './lib/config.js';
// Бірінші лаборатория: React қолданылмайды. DOM қолмен жасалады.
let products = [];
let language = readStorage('language', 'kk');
if (!dictionaries[language])
    language = 'kk';
const source = '/api/products?limit=100';
const grid = document.getElementById('dom-grid');
const status = document.getElementById('dom-status');
let toastTimer;
function t(key) { return dictionaries[language][key] || key; }
function money(value) { return new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : language).format(value) + ' ₸'; }
function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined)
        node.textContent = text;
    if (className)
        node.className = className;
    return node;
}
function currentCart() {
    const value = readStorage('cart', []);
    return Array.isArray(value) ? value.filter(x => Number.isInteger(x.id) && Number.isInteger(x.qty) && x.qty > 0 && x.qty <= 10) : [];
}
function refreshCount() { document.getElementById('cart-count').textContent = currentCart().reduce((sum, item) => sum + item.qty, 0); }
function notify(text) {
    const toast = document.getElementById('dom-toast');
    toast.textContent = text;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2500);
}
function add(id) {
    const cart = currentCart();
    const item = cart.find(p => p.id === id);
    if (item?.qty >= 10) {
        notify(t('countLimit'));
        return;
    }
    if (item)
        item.qty += 1;
    else
        cart.push({ id, qty: 1 });
    if (!writeStorage('cart', cart))
        notify(t('storageError'));
    else
        notify(t('added'));
    refreshCount();
}
function renderProducts() {
    const query = document.getElementById('dom-search').value.trim().toLowerCase();
    const list = products.filter(p => `${p.name} ${t(p.category)}`.toLowerCase().includes(query));
    const sort = document.getElementById('dom-sort').value;
    if (sort === 'priceLow')
        list.sort((a, b) => a.price - b.price);
    if (sort === 'priceHigh')
        list.sort((a, b) => b.price - a.price);
    grid.replaceChildren();
    for (const product of list) {
        const article = element('article', undefined, 'card');
        const art = element('div', undefined, 'product-art');
        const image = document.createElement('img');
        image.src = product.image;
        image.alt = product.name;
        image.loading = 'lazy';
        art.append(image);
        const content = element('div', undefined, 'card-content');
        const name = element('h3', product.name);
        const price = element('strong', money(product.price));
        const button = element('button', t('add'), 'button button-small');
        button.type = 'button';
        button.addEventListener('click', () => add(product.id));
        const purchase = element('div', undefined, 'card-purchase');
        purchase.append(price, button);
        content.append(element('span', t(product.category), 'eyebrow'), name, purchase);
        article.append(art, content);
        grid.append(article);
    }
    status.textContent = list.length ? t('found').replace('{n}', list.length) : t('noResults');
}
function renderLanguage() {
    document.documentElement.lang = language;
    document.getElementById('dom-language').value = language;
    document.querySelectorAll('[data-label]').forEach(node => { node.textContent = t(node.dataset.label); });
    document.getElementById('dom-search').placeholder = t('searchHint');
    document.getElementById('dom-description').textContent = {
        kk: 'fetch() → response.json() → document.createElement() → addEventListener(). Осы бет бірінші жұмыстың DOM нұсқасы.',
        ru: 'fetch() → response.json() → document.createElement() → addEventListener(). Это отдельная DOM-версия первой работы.',
        en: 'fetch() → response.json() → document.createElement() → addEventListener(). This is the separate DOM implementation.',
    }[language];
}
async function loadProducts() {
    grid.replaceChildren();
    status.textContent = t('loading');
    document.getElementById('dom-source').textContent = 'GET ' + source;
    try {
        const response = await fetch(source);
        if (!response.ok)
            throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data))
            throw new Error('Invalid JSON data');
        products = data;
        renderProducts();
    }
    catch (error) {
        products = [];
        status.textContent = t('loadError') + ' (' + error.message + ')';
    }
}
document.getElementById('dom-search').addEventListener('input', renderProducts);
document.getElementById('dom-sort').addEventListener('change', renderProducts);
document.getElementById('dom-language').addEventListener('change', event => {
    language = event.target.value;
    writeStorage('language', language);
    renderLanguage();
    loadProducts();
});
document.getElementById('reload').addEventListener('click', loadProducts);
renderLanguage();
refreshCount();
loadProducts();
