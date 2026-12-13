// Source: src/pages/Cart.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { EmptyState, PageTitle, ProductStatus, Quantity, Summary } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Cart() {
    const { t, items, money, changeQty, setCart, loading, error } = useStore();
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('cart'), subtitle: t('cartSub'), tag: "YOUR PERSONAL COLLECTION" }),
        React.createElement("div", { className: "container section-topless" },
            React.createElement(ProductStatus, null),
            !loading && !error && (items.length ? React.createElement("div", { className: "cart-layout" },
                React.createElement("section", { className: "cart-items", "aria-label": t('cart') },
                    items.map(item => React.createElement("article", { className: "cart-item", key: item.id },
                        React.createElement("a", { className: "cart-art", href: `product.html?id=${item.id}` },
                            React.createElement("img", { src: item.product.image, alt: item.product.name, width: "160", height: "125" })),
                        React.createElement("div", { className: "cart-item-info" },
                            React.createElement("small", null, t(item.product.category)),
                            React.createElement("h2", null,
                                React.createElement("a", { href: `product.html?id=${item.id}` }, item.product.name)),
                            React.createElement("span", null, money(item.product.price)),
                            React.createElement(Quantity, { item: item })),
                        React.createElement("div", { className: "cart-item-end" },
                            React.createElement("button", { className: "icon-button", "aria-label": `${t('remove')} ${item.product.name}`, onClick: () => changeQty(item.id, 0) },
                                React.createElement(Icon, { name: "close", size: 18 })),
                            React.createElement("strong", null, money(item.product.price * item.qty))))),
                    React.createElement("div", { className: "cart-bottom" },
                        React.createElement("a", { className: "text-link", href: "catalog.html" },
                            "\u2190 ",
                            t('continue')),
                        React.createElement("button", { className: "plain-button", onClick: () => { if (confirm(t('clearCartConfirm')))
                                setCart([]); } }, t('clearCart')))),
                React.createElement(Summary, null))
                : React.createElement(EmptyState, { title: t('emptyCart'), text: t('emptyCartText') })))));
}
