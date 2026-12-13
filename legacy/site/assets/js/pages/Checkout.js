// Source: src/pages/Checkout.jsx
import React, { useRef, useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE, localDate, readStorage, writeStorage } from '../lib/config.js';
import { createOrder, downloadOrder, gmailLink, saveOrder } from '../lib/email.js';
import { post } from '../lib/api.js';
import { EmptyState, PageTitle, ProductStatus, Summary } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export function OrderResult({ order, detail = '', onRetry, busy = false }) {
    const { t } = useStore();
    const accepted = order.status === 'accepted';
    return (React.createElement("section", { className: `order-result notice ${accepted ? 'notice-success' : 'notice-error'}`, "aria-live": "polite" },
        React.createElement("span", { className: "eyebrow" },
            t('orderNumber'),
            ": ",
            order.id,
            order.dbIds?.length ? ` / DB #${order.dbIds.join(', #')}` : ''),
        React.createElement("h2", null, t(accepted ? 'dbSaved' : 'notConfirmed')),
        !accepted && React.createElement("p", null,
            t('networkError'),
            " ",
            t('retryWarning')),
        React.createElement("div", { className: "button-row" },
            !accepted && onRetry && React.createElement("button", { className: "button", type: "button", disabled: busy, onClick: () => onRetry(order) }, busy ? t('sending') : t('retry')),
            React.createElement("button", { className: "button button-outline", type: "button", onClick: () => downloadOrder(order) },
                React.createElement(Icon, { name: "download" }),
                t('downloadOrder'))),
        accepted && React.createElement("p", null,
            React.createElement("a", { className: "text-link", href: gmailLink(order), target: "_blank", rel: "noopener noreferrer" },
                t('openGmail'),
                " \u2197"),
            React.createElement("br", null),
            React.createElement("small", null, t('manualNote'))),
        React.createElement("a", { className: "text-link", href: "orders.html" },
            t('orderLink'),
            React.createElement(Icon, { name: "arrow", size: 18 })),
        detail && React.createElement("details", null,
            React.createElement("summary", null, t('technical')),
            React.createElement("code", null, detail))));
}
export default function Checkout() {
    const { t, items, total, shipping, lang, loading, error, setCart, money, setToast } = useStore();
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);
    const [detail, setDetail] = useState('');
    const previous = useRef(null);
    const [draft] = useState(() => readStorage('checkout-draft', {}));
    async function send(order) {
        if (busy)
            return;
        setBusy(true);
        setDetail('');
        setResult(null);
        try {
            const saved = await post('/orders/checkout', { reference: order.id, customer: order.customer, items: order.items.map(i => ({ id: i.id, qty: i.qty })) });
            const updated = { ...order, status: 'accepted', dbIds: saved.orders.map(o => o.id), total: saved.total, shipping: saved.shipping, items: saved.orders.map(o => ({ id: o.product_id, name: o.product_snapshot, qty: o.quantity, price: o.unit_price })) };
            if (!saveOrder(updated))
                setToast(t('storageError'));
            setResult(updated);
            setDetail(`${t('orderNumber')}: ${updated.dbIds.join(', ')}`);
            setCart([]);
            writeStorage('checkout-draft', {});
        }
        catch (e) {
            setResult({ ...order, status: 'pending' });
            setDetail(e.message);
        }
        finally {
            setBusy(false);
        }
    }
    function handleSubmit(event) {
        event.preventDefault();
        if (busy || !items.length)
            return;
        const customer = Object.fromEntries(new FormData(event.currentTarget));
        if (customer.website)
            return;
        delete customer.website;
        const signature = JSON.stringify({ customer, items: items.map(i => [i.id, i.qty, i.product.price]), total });
        if (previous.current?.signature !== signature)
            previous.current = {
                signature, order: createOrder(customer, items, total, shipping, lang),
            };
        send(previous.current.order);
    }
    function saveDraft(event) {
        writeStorage('checkout-draft', Object.fromEntries(new FormData(event.currentTarget)));
    }
    const fields = [
        ['name', 'fullName', 'text', 'name'], ['email', 'email', 'email', 'email'],
        ['phone', 'phone', 'tel', 'tel'], ['city', 'city', 'text', 'address-level2'],
        ['address', 'address', 'text', 'street-address'], ['date', 'date', 'date', 'off'],
    ];
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('checkout'), subtitle: t('checkoutSub'), tag: "ONE LAST STEP" }),
        React.createElement("div", { className: "container section-topless" },
            React.createElement(ProductStatus, null),
            result && React.createElement(OrderResult, { order: result, detail: detail, onRetry: send, busy: busy }),
            !loading && !error && !result?.status?.includes('accepted') && (items.length ? React.createElement("div", { className: "cart-layout checkout-layout" },
                React.createElement("form", { id: "checkout-form", className: "checkout-form", onSubmit: handleSubmit, onChange: saveDraft },
                    React.createElement("span", { className: "eyebrow" }, "01 / YOUR DETAILS"),
                    React.createElement("h2", null, t('customer')),
                    React.createElement("div", { className: "form-grid" },
                        fields.map(([name, label, type, autoComplete]) => React.createElement("div", { className: `field ${name === 'address' ? 'span-two' : ''}`, key: name },
                            React.createElement("label", { htmlFor: `customer-${name}` }, t(label)),
                            React.createElement("input", { id: `customer-${name}`, name: name, type: type, autoComplete: autoComplete, required: true, defaultValue: draft[name] || '', min: type === 'date' ? localDate() : undefined, minLength: type === 'text' ? 2 : undefined, maxLength: type === 'text' ? 200 : undefined, pattern: type === 'tel' ? '[+0-9\\(\\)\\s\\-]{7,25}' : undefined, placeholder: type === 'tel' ? '+7 7XX XXX XX XX' : undefined }))),
                        React.createElement("div", { className: "field span-two" },
                            React.createElement("label", { htmlFor: "customer-comment" },
                                t('comment'),
                                " ",
                                React.createElement("small", null,
                                    "(",
                                    t('optional'),
                                    ")")),
                            React.createElement("textarea", { id: "customer-comment", name: "comment", rows: "3", maxLength: "1000", defaultValue: draft.comment || '' })),
                        React.createElement("div", { className: "honeypot", "aria-hidden": "true" },
                            React.createElement("label", { htmlFor: "customer-website" }, "Website"),
                            React.createElement("input", { id: "customer-website", name: "website", tabIndex: "-1", autoComplete: "off" })),
                        React.createElement("label", { className: "checkbox-field span-two" },
                            React.createElement("input", { name: "consent", type: "checkbox", required: true }),
                            React.createElement("span", null, t('consent')))),
                    React.createElement("p", { className: "receiver" },
                        React.createElement(Icon, { name: "mail", size: 17 }),
                        t('receiver'),
                        ": ",
                        React.createElement("b", null, STORE.email)),
                    React.createElement("button", { type: "submit", className: "button full", disabled: busy }, busy ? React.createElement(React.Fragment, null,
                        React.createElement("span", { className: "spinner" }),
                        t('sending'))
                        : React.createElement(React.Fragment, null,
                            t('submitOrder'),
                            React.createElement(Icon, { name: "arrow" }))),
                    React.createElement("p", { className: "small" }, t('noPayment'))),
                React.createElement("div", { className: "checkout-side" },
                    React.createElement("section", { className: "checkout-preview" },
                        React.createElement("span", { className: "eyebrow" }, "02 / YOUR SELECTION"),
                        React.createElement("h2", null, t('cart')),
                        items.map(item => React.createElement("div", { className: "mini-item", key: item.id },
                            React.createElement("img", { src: item.product.image, alt: "", width: "74", height: "58" }),
                            React.createElement("span", null,
                                item.product.name,
                                React.createElement("small", null,
                                    "\u00D7 ",
                                    item.qty)),
                            React.createElement("b", null, money(item.product.price * item.qty))))),
                    React.createElement(Summary, { action: false })))
                : React.createElement(EmptyState, { title: t('emptyCart'), text: t('emptyCartText') })),
            React.createElement("details", { className: "privacy-details" },
                React.createElement("summary", null, t('privacy')),
                React.createElement("p", null, t('privacyText'))))));
}
