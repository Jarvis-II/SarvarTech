// Source: src/pages/Orders.jsx
import React, { useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { readStorage, writeStorage } from '../lib/config.js';
import { downloadOrder, gmailLink } from '../lib/email.js';
import { EmptyState, PageTitle } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Orders() {
    const { t, money, lang } = useStore();
    const [orders, setOrders] = useState(() => {
        const stored = readStorage('orders', []);
        return Array.isArray(stored) ? stored.filter(o => o.id && o.customer && Array.isArray(o.items) && Number.isFinite(o.total)) : [];
    });
    const statusKeys = { accepted: 'dbSaved', pending: 'pending', activation: 'activationStatus', redirected: 'redirected' };
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('orders'), subtitle: t('historyNote') }),
        React.createElement("section", { className: "container section-topless" }, orders.length ? React.createElement(React.Fragment, null,
            React.createElement("div", { className: "order-list" }, orders.map(order => React.createElement("article", { className: "order-history-card", key: order.id },
                React.createElement("div", { className: "order-heading" },
                    React.createElement("div", null,
                        React.createElement("span", { className: "eyebrow" }, order.id),
                        React.createElement("h2", null, money(order.total)),
                        React.createElement("small", null, new Date(order.created).toLocaleString(lang === 'kk' ? 'kk-KZ' : lang))),
                    React.createElement("span", { className: `status-badge ${order.status === 'accepted' ? 'success' : ''}` }, t(order.dbIds ? 'dbSaved' : order.status === 'accepted' ? 'serviceAccepted' : statusKeys[order.status] || 'pending'))),
                React.createElement("p", null, order.items.map(item => `${item.name} × ${item.qty}`).join(' · ')),
                React.createElement("details", null,
                    React.createElement("summary", null, t('details')),
                    React.createElement("p", null,
                        order.customer.name,
                        " \u00B7 ",
                        order.customer.email),
                    React.createElement("p", null,
                        order.customer.city,
                        " \u00B7 ",
                        order.customer.address)),
                React.createElement("div", { className: "button-row" },
                    React.createElement("button", { className: "button button-outline button-small", onClick: () => downloadOrder(order) },
                        React.createElement(Icon, { name: "download" }),
                        t('downloadOrder')),
                    React.createElement("a", { className: "text-link", href: gmailLink(order), target: "_blank", rel: "noopener noreferrer" },
                        t('openGmail'),
                        " \u2197")),
                React.createElement("small", null, t('manualNote'))))),
            React.createElement("button", { className: "plain-button", onClick: () => { if (confirm(t('clearConfirm'))) {
                    writeStorage('orders', []);
                    setOrders([]);
                } } }, t('clearHistory')))
            : React.createElement(EmptyState, { title: t('noOrders'), text: t('emptyCartText'), icon: "history" }))));
}
