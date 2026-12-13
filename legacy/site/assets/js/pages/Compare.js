// Source: src/pages/Compare.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { PageTitle, ProductStatus, EmptyState } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Compare() {
    const { t, products, compare, compareProduct, add, money, loading, error } = useStore();
    const selected = products.filter(p => compare.includes(p.id));
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('compare'), subtitle: t('emptyCompareText') }),
        React.createElement("section", { className: "container section-topless" },
            React.createElement(ProductStatus, null),
            !loading && !error && (!selected.length ? React.createElement(EmptyState, { title: t('emptyCompare'), text: t('emptyCompareText'), icon: "compare" })
                : React.createElement("div", { className: "table-scroll" },
                    React.createElement("table", { className: "compare-table" },
                        React.createElement("caption", { className: "sr-only" }, t('compare')),
                        React.createElement("thead", null,
                            React.createElement("tr", null,
                                React.createElement("th", { scope: "col" }, t('model')),
                                selected.map(p => React.createElement("th", { scope: "col", key: p.id },
                                    React.createElement("button", { className: "icon-button", "aria-label": `${t('remove')} ${p.name}`, onClick: () => compareProduct(p.id) },
                                        React.createElement(Icon, { name: "close", size: 16 })),
                                    React.createElement("img", { src: p.image, alt: p.name, width: "200", height: "155" }),
                                    React.createElement("a", { href: `product.html?id=${p.id}` }, p.name))))),
                        React.createElement("tbody", null,
                            ['price', 'screen', 'memory', 'connection', 'color'].map(key => React.createElement("tr", { key: key },
                                React.createElement("th", { scope: "row" }, t(key)),
                                selected.map(p => React.createElement("td", { key: p.id }, key === 'price' ? money(p.price) : key === 'color' ? p.color : p.specs[key])))),
                            React.createElement("tr", null,
                                React.createElement("th", { scope: "row" }, t('cart')),
                                selected.map(p => React.createElement("td", { key: p.id },
                                    React.createElement("button", { className: "button button-small", onClick: () => add(p.id) }, t('add'))))))))))));
}
