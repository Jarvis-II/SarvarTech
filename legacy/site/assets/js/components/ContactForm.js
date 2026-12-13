// Source: src/components/ContactForm.jsx
import React, { useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE, localDate } from '../lib/config.js';
import { post } from '../lib/api.js';
import Icon from './Icon.js';
export default function ContactForm() {
    const { t, products, loading, error } = useStore();
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);
    async function handleSubmit(event) {
        event.preventDefault();
        if (busy)
            return;
        const data = Object.fromEntries(new FormData(event.currentTarget));
        if (data.website)
            return;
        setBusy(true);
        setResult(null);
        try {
            const saved = await post('/orders', { name: data.name, email: data.email, phone: data.phone, product_id: Number(data.product_id), quantity: Number(data.volume), date: data.date, comment: data.comment });
            setResult({ id: saved.id });
            alert(`${t('orderNumber')}: ${saved.id}`);
        }
        catch (e) {
            setResult({ error: e.message });
        }
        finally {
            setBusy(false);
        }
    }
    return (React.createElement("section", { id: "contact", className: "contact-section" },
        React.createElement("div", { className: "contact-copy" },
            React.createElement("span", { className: "eyebrow" }, "FOR TEAMS & BIG IDEAS"),
            React.createElement("h2", null,
                t('wholesale'),
                React.createElement("span", { className: "title-dot" }, ".")),
            React.createElement("p", null, t('wholesaleText')),
            React.createElement("a", { className: "text-link", href: `mailto:${STORE.email}` },
                React.createElement(Icon, { name: "mail" }),
                STORE.email)),
        React.createElement("form", { className: "contact-form form-grid", onSubmit: handleSubmit },
            React.createElement("div", { className: "field" },
                React.createElement("label", { htmlFor: "bulk-name" }, t('organization')),
                React.createElement("input", { id: "bulk-name", name: "name", type: "text", required: true, minLength: "2", maxLength: "100", autoComplete: "name" })),
            React.createElement("div", { className: "field" },
                React.createElement("label", { htmlFor: "bulk-email" }, t('email')),
                React.createElement("input", { id: "bulk-email", name: "email", type: "email", required: true, autoComplete: "email" })),
            React.createElement("div", { className: "field" },
                React.createElement("label", { htmlFor: "bulk-phone" }, t('phone')),
                React.createElement("input", { id: "bulk-phone", name: "phone", type: "tel", required: true, pattern: "[+0-9\\(\\)\\s\\-]{7,25}", placeholder: "+7 7XX XXX XX XX", autoComplete: "tel" })),
            React.createElement("div", { className: "field" },
                React.createElement("label", { htmlFor: "bulk-volume" }, t('volume')),
                React.createElement("input", { id: "bulk-volume", name: "volume", type: "number", min: "10", max: "10000", step: "1", required: true })),
            React.createElement("div", { className: "field span-two" },
                React.createElement("label", { htmlFor: "bulk-product" }, t('chooseProduct')),
                React.createElement("select", { id: "bulk-product", name: "product_id", required: true, defaultValue: "" },
                    React.createElement("option", { value: "", disabled: true }, t('chooseProduct')),
                    products.map(p => React.createElement("option", { key: p.id, value: p.id }, p.name)))),
            React.createElement("div", { className: "field span-two" },
                React.createElement("label", { htmlFor: "bulk-date" }, t('date')),
                React.createElement("input", { id: "bulk-date", name: "date", type: "date", min: localDate(), required: true })),
            React.createElement("div", { className: "field span-two" },
                React.createElement("label", { htmlFor: "bulk-comment" },
                    t('comment'),
                    " ",
                    React.createElement("small", null,
                        "(",
                        t('optional'),
                        ")")),
                React.createElement("textarea", { id: "bulk-comment", name: "comment", rows: "3", maxLength: "1000" })),
            React.createElement("div", { className: "honeypot", "aria-hidden": "true" },
                React.createElement("label", { htmlFor: "bulk-website" }, "Website"),
                React.createElement("input", { id: "bulk-website", name: "website", tabIndex: "-1", autoComplete: "off" })),
            React.createElement("label", { className: "checkbox-field span-two" },
                React.createElement("input", { type: "checkbox", required: true, name: "consent" }),
                React.createElement("span", null, t('consent'))),
            React.createElement("div", { className: "span-two" },
                React.createElement("button", { className: "button", type: "submit", disabled: busy || loading || !!error || !products.length },
                    busy ? t('sending') : t('submitInquiry'),
                    React.createElement(Icon, { name: "arrow" }))),
            result && React.createElement("div", { className: `notice span-two ${result.id ? 'notice-success' : 'notice-error'}`, role: "status" }, result.id ? `${t('dbSaved')} · ${t('orderNumber')}: ${result.id}` : result.error))));
}
