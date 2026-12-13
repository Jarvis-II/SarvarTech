// Source: src/components/Shared.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from './Icon.js';
export function PageTitle({ title, subtitle, tag = 'SARVAR TECH / COLLECTION', children }) {
    return (React.createElement("section", { className: "page-title container" },
        React.createElement("span", { className: "eyebrow" }, tag),
        React.createElement("h1", null,
            title,
            React.createElement("span", { className: "title-dot" }, ".")),
        subtitle && React.createElement("p", null, subtitle),
        children));
}
export function EmptyState({ title, text, icon = 'bag' }) {
    const { t } = useStore();
    return (React.createElement("div", { className: "empty-state" },
        React.createElement("span", { className: "empty-icon" },
            React.createElement(Icon, { name: icon, size: 38 })),
        React.createElement("h2", null, title),
        React.createElement("p", null, text),
        React.createElement("a", { className: "button", href: "catalog.html" },
            t('explore'),
            React.createElement(Icon, { name: "arrow" }))));
}
export function ProductStatus() {
    const { t, loading, error, retry } = useStore();
    if (loading)
        return (React.createElement("div", { className: "loading-state", role: "status" },
            React.createElement("span", { className: "spinner" }),
            t('loading')));
    if (error)
        return (React.createElement("div", { className: "notice notice-error", role: "alert" },
            React.createElement("h2", null, t('loadError')),
            React.createElement("code", null, error),
            React.createElement("button", { className: "button", onClick: retry }, t('retry'))));
    return null;
}
export function DeliveryAside() {
    const { t } = useStore();
    return (React.createElement("aside", { id: "delivery", className: "sidebar" },
        React.createElement("span", { className: "icon-tile" },
            React.createElement(Icon, { name: "truck", size: 27 })),
        React.createElement("h2", null, t('delivery')),
        React.createElement("p", null, t('deliveryText')),
        React.createElement("hr", null),
        React.createElement("h3", null, t('support')),
        React.createElement("p", null, t('supportText')),
        React.createElement("a", { className: "text-link", href: "contact.html" },
            t('contact'),
            React.createElement(Icon, { name: "arrow", size: 18 })),
        React.createElement("div", { className: "sidebar-note" },
            React.createElement(Icon, { name: "code", size: 19 }),
            React.createElement("span", null, t('noPayment')))));
}
export function Summary({ action = true }) {
    const { t, items, subtotal, shipping, total, money } = useStore();
    return (React.createElement("aside", { className: "summary" },
        React.createElement("span", { className: "eyebrow" }, "YOUR SELECTION"),
        React.createElement("h2", null, t('total')),
        React.createElement("div", { className: "summary-row" },
            React.createElement("span", null, t('subtotal')),
            React.createElement("span", null, money(subtotal))),
        React.createElement("div", { className: "summary-row" },
            React.createElement("span", null, t('delivery')),
            React.createElement("span", null, shipping ? money(shipping) : t('free'))),
        React.createElement("div", { className: "summary-row summary-total" },
            React.createElement("span", null, t('total')),
            React.createElement("strong", null, money(total))),
        action && items.length > 0 && React.createElement("a", { className: "button full", href: "checkout.html" },
            t('checkout'),
            React.createElement(Icon, { name: "arrow" })),
        React.createElement("p", { className: "small" }, t('noPayment'))));
}
export function Quantity({ item }) {
    const { t, changeQty } = useStore();
    return (React.createElement("div", { className: "quantity" },
        React.createElement("button", { type: "button", "aria-label": `${t('minus') === 'minus' ? '−' : t('minus')} ${item.product.name}`, onClick: () => changeQty(item.id, item.qty - 1) },
            React.createElement(Icon, { name: "minus", size: 14 })),
        React.createElement("output", { "aria-label": t('quantity') }, item.qty),
        React.createElement("button", { type: "button", disabled: item.qty >= 10, "aria-label": `+ ${item.product.name}`, onClick: () => changeQty(item.id, item.qty + 1) },
            React.createElement(Icon, { name: "plus", size: 14 }))));
}
