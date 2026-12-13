// Source: src/components/Footer.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE } from '../lib/config.js';
import { Logo } from './Header.js';
export default function Footer() {
    const { t } = useStore();
    return (React.createElement("footer", { className: "site-footer" },
        React.createElement("div", { className: "container footer-grid" },
            React.createElement("div", null,
                React.createElement(Logo, null),
                React.createElement("p", null, t('footerTag')),
                React.createElement("p", { className: "small" }, t('footerNote'))),
            React.createElement("div", null,
                React.createElement("h2", null, t('links')),
                React.createElement("a", { href: "catalog.html" }, t('catalog')),
                React.createElement("a", { href: "cart.html" }, t('cart')),
                React.createElement("a", { href: "orders.html" }, t('orders'))),
            React.createElement("div", null,
                React.createElement("h2", null, t('resources')),
                React.createElement("a", { href: "manager.html" }, t('manager')),
                React.createElement("a", { href: "lab.html" }, t('lab')),
                React.createElement("a", { href: "budget.html" }, t('budget')),
                React.createElement("a", { href: "dom.html" }, "DOM + Fetch"),
                React.createElement("a", { href: "about.html" }, t('about'))),
            React.createElement("address", null,
                React.createElement("h2", null, t('contact')),
                React.createElement("a", { href: `mailto:${STORE.email}` }, STORE.email),
                React.createElement("span", null, t('location')),
                React.createElement("span", null,
                    t('phone'),
                    ": ",
                    STORE.phone || t('notProvided')),
                React.createElement("small", null, t('author')))),
        React.createElement("div", { className: "container footer-bottom" },
            React.createElement("small", null, t('copyright')),
            React.createElement("span", null, "DESIGNED AROUND YOU \u2197"))));
}
