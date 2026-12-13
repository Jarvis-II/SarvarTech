// Source: src/components/ProductCard.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from './Icon.js';
// props: product, onAdd және featured. Карточканың жеке, қайта қолданылатын компоненті.
export default function ProductCard({ product, onAdd, featured = false }) {
    const { t, money, lang, favorites, favorite, compare, compareProduct } = useStore();
    return (React.createElement("article", { className: `card${featured ? ' card--featured' : ''}`, "data-product": product.id },
        React.createElement("div", { className: `product-art tone-${product.category}` },
            featured && React.createElement("span", { className: "badge" }, t('featured')),
            React.createElement("div", { className: "card-tools" },
                React.createElement("button", { type: "button", className: `icon-button${favorites.includes(product.id) ? ' selected' : ''}`, "aria-label": favorites.includes(product.id) ? t('removeFavorite') : t('saveFavorite'), "aria-pressed": favorites.includes(product.id), onClick: () => favorite(product.id) },
                    React.createElement(Icon, { name: "heart" })),
                React.createElement("button", { type: "button", className: `icon-button${compare.includes(product.id) ? ' selected' : ''}`, "aria-label": t('addCompare'), "aria-pressed": compare.includes(product.id), onClick: () => compareProduct(product.id) },
                    React.createElement(Icon, { name: "compare" }))),
            React.createElement("a", { href: `product.html?id=${product.id}`, tabIndex: -1, "aria-hidden": "true" },
                React.createElement("img", { src: product.image, alt: product.name, loading: "lazy", width: "640", height: "500" }))),
        React.createElement("div", { className: "card-content" },
            React.createElement("span", { className: "eyebrow muted" },
                t(product.category),
                " ",
                React.createElement("span", null,
                    "/ ",
                    String(product.id).padStart(2, '0'))),
            React.createElement("h3", null,
                React.createElement("a", { href: `product.html?id=${product.id}` }, product.name)),
            React.createElement("p", { className: "card-description" }, featured ? product.description[lang] : `${product.color} · ${product.specs.memory !== '—' ? product.specs.memory : product.specs.connection}`),
            React.createElement("div", { className: "card-purchase" },
                React.createElement("strong", null, money(product.price)),
                React.createElement("button", { type: "button", className: "button button-small add-button", "data-add": product.id, onClick: () => onAdd(product.id) },
                    React.createElement(Icon, { name: "plus", size: 16 }),
                    React.createElement("span", null, t('add')))))));
}
