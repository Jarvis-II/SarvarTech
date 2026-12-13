// Source: src/lib/store.jsx
import { allProducts } from './api.js';
import React, { createContext, useContext, useEffect, useMemo, useState } from './react.js';
import { dictionaries } from './i18n.js';
import { STORE, STORAGE, readStorage, writeStorage } from './config.js';
const StoreContext = createContext(null);
function safeArray(key) {
    const value = readStorage(key, []);
    return Array.isArray(value) ? value : [];
}
export function StoreProvider({ children }) {
    const [lang, setLanguage] = useState(() => {
        const saved = readStorage('language', 'kk');
        return dictionaries[saved] ? saved : 'kk';
    });
    const [theme, setTheme] = useState(() => readStorage('theme', 'light') === 'dark' ? 'dark' : 'light');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const [cart, setCart] = useState(() => safeArray('cart').filter(item => Number.isInteger(item.id) && Number.isInteger(item.qty) && item.qty > 0 && item.qty <= 10));
    const [favorites, setFavorites] = useState(() => safeArray('favorites').filter(Number.isInteger));
    const [compare, setCompare] = useState(() => safeArray('compare').filter(Number.isInteger).slice(0, 3));
    const [toast, setToast] = useState('');
    function t(key, values = {}) {
        let text = dictionaries[lang][key] || dictionaries.kk[key] || key;
        for (const [name, value] of Object.entries(values))
            text = text.replaceAll(`{${name}}`, value);
        return text;
    }
    function money(value) {
        return new Intl.NumberFormat({ kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-US' }[lang], {
            maximumFractionDigits: 0,
        }).format(value) + ' ₸';
    }
    // useEffect: серверден деректерді алу, жүктеу және қате күйлері.
    useEffect(() => {
        const controller = new AbortController();
        async function loadProducts() {
            setLoading(true);
            setError('');
            try {
                const data = await allProducts(controller.signal);
                if (!Array.isArray(data) || !data.every(p => Number.isInteger(p.id) && typeof p.name === 'string' && p.price >= 0)) {
                    throw new Error('Invalid products data');
                }
                setProducts(data.map(p => ({ ...p, category: p.category || 'accessories', description: { kk: p.name, ru: p.name, en: p.name, ...p.description }, specs: { screen: '—', memory: '—', connection: '—', ...p.specs } })));
            }
            catch (exception) {
                if (exception.name !== 'AbortError')
                    setError(exception.message);
            }
            finally {
                if (!controller.signal.aborted)
                    setLoading(false);
            }
        }
        loadProducts();
        return () => controller.abort();
    }, [attempt]);
    useEffect(() => {
        document.documentElement.lang = lang;
        writeStorage('language', lang);
        document.title = 'SARVAR TECH — ' + (dictionaries[lang][document.body.dataset.page] || 'Collection');
    }, [lang]);
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        writeStorage('theme', theme);
    }, [theme]);
    useEffect(() => { writeStorage('cart', cart); }, [cart]);
    useEffect(() => { writeStorage('favorites', favorites); }, [favorites]);
    useEffect(() => { writeStorage('compare', compare); }, [compare]);
    useEffect(() => {
        if (!toast)
            return;
        const timer = setTimeout(() => setToast(''), 3000);
        return () => clearTimeout(timer);
    }, [toast]);
    useEffect(() => {
        function sync(event) {
            if (event.key === `${STORAGE}:cart`) {
                setCart(safeArray('cart').filter(x => Number.isInteger(x.id) && x.qty > 0 && x.qty <= 10));
            }
        }
        addEventListener('storage', sync);
        return () => removeEventListener('storage', sync);
    }, []);
    const items = useMemo(() => cart.map(item => ({ ...item, product: products.find(p => p.id === item.id) }))
        .filter(item => item.product), [cart, products]);
    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    const shipping = subtotal > 0 && subtotal < STORE.freeShipping ? STORE.shipping : 0;
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    function add(id) {
        const current = cart.find(item => item.id === id);
        if (current?.qty >= 10) {
            setToast(t('countLimit'));
            return;
        }
        setCart(previous => {
            const existing = previous.find(item => item.id === id);
            return existing
                ? previous.map(item => item.id === id ? { ...item, qty: Math.min(10, item.qty + 1) } : item)
                : [...previous, { id, qty: 1 }];
        });
        setToast(t('added'));
    }
    function changeQty(id, quantity) {
        setCart(previous => quantity <= 0
            ? previous.filter(item => item.id !== id)
            : previous.map(item => item.id === id ? { ...item, qty: Math.min(10, quantity) } : item));
    }
    function favorite(id) {
        setFavorites(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]);
        setToast(t('saved'));
    }
    function compareProduct(id) {
        if (compare.includes(id))
            setCompare(previous => previous.filter(item => item !== id));
        else if (compare.length < 3)
            setCompare(previous => [...previous, id]);
        else
            setToast(t('compareMax'));
    }
    const value = {
        lang, setLanguage, theme, setTheme, products, loading, error, retry: () => setAttempt(n => n + 1),
        t, money, cart, setCart, items, subtotal, shipping, total: subtotal + shipping, count,
        favorites, favorite, compare, compareProduct, add, changeQty, toast, setToast,
    };
    return (React.createElement(StoreContext.Provider, { value: value }, children));
}
export function useStore() { return useContext(StoreContext); }
