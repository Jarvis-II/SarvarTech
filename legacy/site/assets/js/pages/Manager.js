// Source: src/pages/Manager.jsx
import React, { useEffect, useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { api, post, allProducts } from '../lib/api.js';
import { PageTitle } from '../components/Shared.js';
const blank = { name: '', price: '', category: 'accessories', image: 'assets/images/mark.svg', unit: 'шт' };
const statuses = ['new', 'processing', 'done', 'cancelled'];
const labels = { kk: { title: 'Зертханалық жұмыс №6', note: 'Жергілікті оқу панелі. Тек сынақ деректерін қолданыңыз.', products: 'Тауарлар', orders: 'Өтінімдер', add: 'Қосу', edit: 'Өзгерту', del: 'Жою', save: 'Сақтау', cancel: 'Болдырмау', all: 'Барлығы', refresh: 'Жаңарту', name: 'Атауы', price: 'Бағасы', category: 'Санаты', image: 'Сурет жолы', status: 'Мәртебе', confirm: 'Тауарды жою керек пе?', healthy: 'Дерекқор қосылған', deleted: 'Тауар жойылды', success: 'Сақталды', noOrders: 'Өтінімдер жоқ' }, ru: { title: 'Лабораторная работа №6', note: 'Локальная учебная панель. Используйте только тестовые данные.', products: 'Товары', orders: 'Заказы и заявки', add: 'Добавить', edit: 'Изменить', del: 'Удалить', save: 'Сохранить', cancel: 'Отмена', all: 'Все', refresh: 'Обновить', name: 'Название', price: 'Цена', category: 'Категория', image: 'Путь изображения', status: 'Статус', confirm: 'Удалить товар?', healthy: 'База данных подключена', deleted: 'Товар удалён', success: 'Сохранено', noOrders: 'Заказов нет' }, en: { title: 'Lab 6', note: 'Local educational panel. Use test data only.', products: 'Products', orders: 'Orders', add: 'Add', edit: 'Edit', del: 'Delete', save: 'Save', cancel: 'Cancel', all: 'All', refresh: 'Refresh', name: 'Name', price: 'Price', category: 'Category', image: 'Image path', status: 'Status', confirm: 'Delete product?', healthy: 'Database connected', deleted: 'Product deleted', success: 'Saved', noOrders: 'No orders' } };
export default function Manager() {
    const { lang, t, money, retry } = useStore(), l = labels[lang];
    const [products, setProducts] = useState([]), [orders, setOrders] = useState([]), [filter, setFilter] = useState(''), [form, setForm] = useState(blank), [editing, setEditing] = useState(null), [message, setMessage] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false), [connected, setConnected] = useState(false);
    async function refresh(status = filter) { const [h, p, o] = await Promise.all([api('/health'), allProducts(), api('/orders' + (status ? '?status=' + status : ''))]); setConnected(h.db === 'connected'); setProducts(p); setOrders(o); }
    useEffect(() => { let active = true; const controller = new AbortController(); Promise.all([api('/health', { signal: controller.signal }), allProducts(controller.signal), api('/orders' + (filter ? '?status=' + filter : ''), { signal: controller.signal })]).then(([h, p, o]) => { if (active) {
        setConnected(h.db === 'connected');
        setProducts(p);
        setOrders(o);
        setError('');
    } }).catch(e => { if (active)
        setError(e.message); }); return () => { active = false; controller.abort(); }; }, [filter]);
    async function action(fn, msg) { setBusy(true); setError(''); setMessage(''); try {
        await fn();
        setMessage(msg);
        await refresh();
        retry();
    }
    catch (e) {
        setError(e.message);
    }
    finally {
        setBusy(false);
    } }
    function reset() { setEditing(null); setForm(blank); }
    function submit(e) { e.preventDefault(); const body = { ...form, price: Number(form.price) }; action(async () => { if (editing === null)
        await post('/products', body);
    else
        await api('/products/' + editing, { method: 'PUT', body: JSON.stringify(body) }); reset(); }, l.success); }
    return React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: l.title, subtitle: l.note, tag: "SARVAR TECH / POSTGRESQL" }),
        React.createElement("section", { className: "container section-topless lab6-manager" },
            React.createElement("div", { className: "button-row" },
                React.createElement("span", { className: "status-badge" }, connected ? l.healthy : 'PostgreSQL'),
                React.createElement("button", { className: "button button-outline", disabled: busy, onClick: () => action(async () => { }, l.success) }, l.refresh),
                React.createElement("a", { className: "text-link", href: "/api/health", target: "_blank", rel: "noreferrer" }, "API health \u2197")),
            error && React.createElement("p", { className: "notice notice-error", role: "alert" }, error),
            message && React.createElement("p", { role: "status", className: "notice notice-success" }, message),
            React.createElement("h2", null,
                l.products,
                " \u00B7 CRUD"),
            React.createElement("form", { className: "form-grid checkout-form", onSubmit: submit },
                ['name', 'price', 'category', 'image'].map(key => React.createElement("div", { className: "field", key: key },
                    React.createElement("label", { htmlFor: 'manager-' + key }, l[key]),
                    key === 'category' ? React.createElement("select", { id: 'manager-' + key, value: form[key] || 'accessories', onChange: e => setForm(f => ({ ...f, [key]: e.target.value })) }, ['phones', 'laptops', 'tablets', 'audio', 'wearables', 'accessories'].map(c => React.createElement("option", { key: c, value: c }, t(c)))) : React.createElement("input", { id: 'manager-' + key, type: key === 'price' ? 'number' : 'text', min: key === 'price' ? 0 : undefined, step: key === 'price' ? 1 : undefined, required: key !== 'image', value: form[key] ?? '', onChange: e => setForm(f => ({ ...f, [key]: e.target.value })) }))),
                React.createElement("div", { className: "button-row span-two" },
                    React.createElement("button", { type: "submit", className: "button", disabled: busy }, editing === null ? l.add : l.save),
                    editing !== null && React.createElement("button", { type: "button", className: "button button-outline", onClick: reset }, l.cancel))),
            React.createElement("div", { className: "lab6-table" },
                React.createElement("table", null,
                    React.createElement("thead", null,
                        React.createElement("tr", null,
                            React.createElement("th", null, "ID"),
                            React.createElement("th", null, l.name),
                            React.createElement("th", null, l.category),
                            React.createElement("th", null, l.price),
                            React.createElement("th", null, "CRUD"))),
                    React.createElement("tbody", null, products.map(p => React.createElement("tr", { key: p.id },
                        React.createElement("td", null, p.id),
                        React.createElement("td", null, p.name),
                        React.createElement("td", null, t(p.category || 'accessories')),
                        React.createElement("td", null, money(p.price)),
                        React.createElement("td", null,
                            React.createElement("div", { className: "button-row" },
                                React.createElement("button", { className: "button button-small button-outline", disabled: busy, onClick: () => { setEditing(p.id); setForm({ ...p, category: p.category || 'accessories' }); document.getElementById('manager-name')?.focus(); } }, l.edit),
                                React.createElement("button", { className: "button button-small button-outline", disabled: busy, onClick: () => { if (confirm(l.confirm))
                                        action(async () => { await api('/products/' + p.id, { method: 'DELETE' }); if (editing === p.id)
                                            reset(); }, l.deleted); } }, l.del)))))))),
            React.createElement("h2", null,
                l.orders,
                " \u00B7 LEFT JOIN / PATCH"),
            React.createElement("label", { className: "field" },
                l.status,
                React.createElement("select", { value: filter, onChange: e => setFilter(e.target.value) },
                    React.createElement("option", { value: "" }, l.all),
                    statuses.map(s => React.createElement("option", { key: s }, s)))),
            React.createElement("div", { className: "lab6-table" },
                React.createElement("table", null,
                    React.createElement("thead", null,
                        React.createElement("tr", null,
                            React.createElement("th", null, "ID"),
                            React.createElement("th", null, l.name),
                            React.createElement("th", null, l.products),
                            React.createElement("th", null, t('volume')),
                            React.createElement("th", null, l.status))),
                    React.createElement("tbody", null, orders.map(o => React.createElement("tr", { key: o.id },
                        React.createElement("td", null, o.id),
                        React.createElement("td", null,
                            o.name,
                            React.createElement("br", null),
                            React.createElement("small", null, o.email)),
                        React.createElement("td", null,
                            o.product_name || '—',
                            !o.product_name && o.product_snapshot ? React.createElement("small", null,
                                " (",
                                o.product_snapshot,
                                ")") : null,
                            React.createElement("br", null),
                            React.createElement("small", null,
                                o.kind,
                                " ",
                                o.checkout_ref || '')),
                        React.createElement("td", null, o.quantity),
                        React.createElement("td", null,
                            React.createElement("select", { "aria-label": `${l.status} ${o.id}`, disabled: busy, value: o.status, onChange: e => { const status = e.target.value; action(() => api('/orders/' + o.id, { method: 'PATCH', body: JSON.stringify({ status }) }), l.success); } }, statuses.map(s => React.createElement("option", { key: s }, s)))))))),
                !orders.length && React.createElement("p", null, l.noOrders))));
}
