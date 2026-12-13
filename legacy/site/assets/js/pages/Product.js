// Source: src/pages/Product.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { ProductStatus, EmptyState } from '../components/Shared.js';
import ProductCard from '../components/ProductCard.js';
import Icon from '../components/Icon.js';
export default function Product() {
    const { t, lang, money, products, loading, error, add, favorite, favorites, compareProduct } = useStore();
    const product = products.find(item => item.id === Number(new URLSearchParams(location.search).get('id')));
    if (loading || error)
        return (React.createElement("div", { className: "container section" },
            React.createElement(ProductStatus, null)));
    if (!product)
        return (React.createElement(EmptyState, { title: t('pageMissing'), text: t('noResultsText') }));
    return (React.createElement(React.Fragment, null,
        React.createElement("section", { className: "container product-detail" },
            React.createElement("a", { className: "text-link breadcrumb", href: "catalog.html" },
                "\u2190 ",
                t('catalog'),
                " / ",
                t(product.category)),
            React.createElement("div", { className: `detail-art tone-${product.category}` },
                React.createElement("img", { src: product.image, alt: product.name, width: "640", height: "500" })),
            React.createElement("div", { className: "detail-info" },
                React.createElement("span", { className: "eyebrow" },
                    "SARVAR SELECT / ",
                    String(product.id).padStart(2, '0')),
                React.createElement("h1", null, product.name),
                React.createElement("p", null, product.description[lang]),
                React.createElement("span", { className: "model-label" },
                    React.createElement("span", { className: "status-dot" }),
                    t('stock')),
                React.createElement("strong", { className: "detail-price" }, money(product.price)),
                React.createElement("div", { className: "button-row" },
                    React.createElement("button", { className: "button", "data-add": product.id, onClick: () => add(product.id) },
                        React.createElement(Icon, { name: "bag" }),
                        t('add')),
                    React.createElement("button", { className: "icon-button bordered", "aria-label": t('saveFavorite'), "aria-pressed": favorites.includes(product.id), onClick: () => favorite(product.id) },
                        React.createElement(Icon, { name: "heart" })),
                    React.createElement("button", { className: "icon-button bordered", "aria-label": t('addCompare'), onClick: () => compareProduct(product.id) },
                        React.createElement(Icon, { name: "compare" }))),
                React.createElement("dl", { className: "spec-list" },
                    Object.entries(product.specs).map(([key, value]) => React.createElement("div", { key: key },
                        React.createElement("dt", null, t(key)),
                        React.createElement("dd", null, value))),
                    React.createElement("div", null,
                        React.createElement("dt", null, t('color')),
                        React.createElement("dd", null, product.color))),
                React.createElement("p", { className: "small" }, t('footerNote')))),
        React.createElement("section", { className: "container section" },
            React.createElement("div", { className: "section-heading" },
                React.createElement("h2", null, t('related'))),
            React.createElement("div", { className: "home-grid" }, products.filter(p => p.id !== product.id).slice(0, 3).map(p => React.createElement(ProductCard, { key: p.id, product: p, onAdd: add }))))));
}
