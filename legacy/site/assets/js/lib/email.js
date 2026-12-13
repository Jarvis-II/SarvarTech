// Source: src/lib/email.js
import { STORE, readStorage, writeStorage } from './config.js';
export function createOrder(customer, items, total, shipping, lang) {
    const random = globalThis.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2, 10);
    return {
        id: `ST-${Date.now().toString(36).toUpperCase()}-${random.toUpperCase()}`,
        created: new Date().toISOString(),
        status: 'pending',
        customer,
        items: items.map(item => ({ id: item.id, name: item.product.name, qty: item.qty, price: item.product.price })),
        total,
        shipping,
        lang,
    };
}
export function saveOrder(order) {
    const stored = readStorage('orders', []);
    const orders = Array.isArray(stored) ? stored : [];
    return writeStorage('orders', [order, ...orders.filter(item => item.id !== order.id)].slice(0, 50));
}
export function orderText(order) {
    const c = order.customer;
    const rows = order.items.map(item => `${item.name} × ${item.qty} = ${item.price * item.qty} KZT`);
    return [
        'SARVAR TECH / ' + order.id,
        `Date: ${order.created}`,
        `Name: ${c.name || ''}`,
        `Email: ${c.email || ''}`,
        `Phone: ${c.phone || ''}`,
        `City: ${c.city || ''}`,
        `Address: ${c.address || ''}`,
        `Preferred date: ${c.date || ''}`,
        '', ...rows, '',
        `Delivery: ${order.shipping} KZT`,
        `TOTAL: ${order.total} KZT`,
        `Comment: ${c.comment || ''}`,
        '', 'Learning project: no online payment was taken.',
    ].join('\n');
}
export function orderFields(order) {
    return {
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone,
        order_id: order.id,
        message: orderText(order),
        _subject: `SARVAR TECH — ${order.id}`,
        _replyto: order.customer.email,
        _template: 'table',
        _captcha: 'false',
        _honey: '',
        _url: location.href,
    };
}
// Сол AgroMarket endpoint. HTTP 200 өзі жеткілікті емес: JSON-дағы success тексеріледі.
export async function sendFields(fields) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), STORE.timeout);
    try {
        const form = new FormData();
        for (const [key, value] of Object.entries(fields))
            form.append(key, String(value ?? ''));
        const response = await fetch(STORE.ajax, {
            method: 'POST', headers: { Accept: 'application/json' }, body: form, signal: controller.signal,
        });
        if (!response.ok)
            throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        const message = String(result.message || '');
        if (/activat|confirm\s+(your|the)\s+(email|form)/i.test(message)) {
            return { status: 'activation', detail: message };
        }
        if (result.success === true || result.success === 'true')
            return { status: 'accepted', detail: message };
        return { status: 'pending', detail: message || 'Service did not confirm acceptance' };
    }
    catch (error) {
        return { status: 'pending', detail: error.name === 'AbortError' ? 'Timeout (15 seconds)' : error.message };
    }
    finally {
        clearTimeout(timer);
    }
}
// Қолмен таңдалатын резерв. Автоматты retry жоқ: қайталанған тапсырыс жасалмайды.
export function submitDirect(fields) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = STORE.direct;
    form.target = '_blank';
    form.rel = 'noopener';
    for (const [name, value] of Object.entries(fields)) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = String(value ?? '');
        form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
    form.remove();
}
export function gmailLink(order) {
    const params = new URLSearchParams({
        view: 'cm', fs: '1', to: STORE.email,
        su: 'SARVAR TECH — ' + order.id, body: orderText(order)
    });
    return 'https://mail.google.com/mail/?' + params.toString();
}
export function downloadOrder(order) {
    const blob = new Blob(['\ufeff' + orderText(order)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${order.id}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
