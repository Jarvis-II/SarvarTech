// Source: src/pages/Catalog.jsx
import React, { useEffect, useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { PageTitle, ProductStatus, DeliveryAside } from '../components/Shared.js';
import ProductCard from '../components/ProductCard.js';
import ContactForm from '../components/ContactForm.js';
import Icon from '../components/Icon.js';
import { api } from '../lib/api.js';
export default function Catalog() {
    const { products, t, money, add, loading, error } = useStore();
    const categories = ['all', 'phones', 'laptops', 'tablets', 'audio', 'wearables', 'accessories'];
    const requested = new URLSearchParams(location.search).get('category');
    const [category, setCategory] = useState(categories.includes(requested) ? requested : 'all');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('popular');
    const [limit, setLimit] = useState(900000);
    const [page, setPage] = useState(0);
    const [filtered, setFiltered] = useState([]);
    const [hasNext, setHasNext] = useState(false);
    const [catalogBusy, setCatalogBusy] = useState(true);
    const [catalogError, setCatalogError] = useState('');
    const size = 6;
    useEffect(() => {
        const controller = new AbortController();
        setCatalogBusy(true);
        setCatalogError('');
        const params = new URLSearchParams({ search, sort: ({ priceLow: 'price', priceHigh: '-price', nameSort: 'name' })[sort] || '', limit: String(size + 1), offset: String(page * size), maxPrice: String(limit) });
        if (category !== 'all')
            params.set('category', category);
        api('/products?' + params, { signal: controller.signal }).then(rows => {
            if (controller.signal.aborted)
                return;
            setHasNext(rows.length > size);
            setFiltered(rows.slice(0, size).map(p => ({ ...p, category: p.category || 'accessories', description: { kk: p.name, ru: p.name, en: p.name, ...p.description }, specs: { memory: '—', connection: '—', ...p.specs } })));
        }).catch(e => { if (!controller.signal.aborted) {
            setCatalogError(e.message);
            setFiltered([]);
            setHasNext(false);
        } }).finally(() => { if (!controller.signal.aborted)
            setCatalogBusy(false); });
        return () => controller.abort();
    }, [search, sort, category, limit, page, products]);
    function reset() { setPage(0); setCategory('all'); setSearch(''); setLimit(900000); setSort('popular'); }
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('catalog'), subtitle: t('collectionSub') }),
        React.createElement("div", { className: "page container" },
            React.createElement("section", { id: "catalog", className: "catalog-section" },
                React.createElement("div", { className: "catalog-toolbar" },
                    React.createElement("h2", null, t('collection')),
                    React.createElement("label", { className: "search-field" },
                        React.createElement("span", { className: "sr-only" }, t('search')),
                        React.createElement(Icon, { name: "search" }),
                        React.createElement("input", { id: "product-search", type: "search", placeholder: t('searchHint'), value: search, onChange: event => { setPage(0); setSearch(event.target.value); } }))),
                React.createElement("div", { className: "category-tabs", "aria-label": t('catalog') }, categories.map(c => React.createElement("button", { key: c, "aria-pressed": category === c, className: category === c ? 'active' : '', onClick: () => { setPage(0); setCategory(c); } }, t(c)))),
                React.createElement("div", { className: "filter-row" },
                    React.createElement("label", { className: "price-filter" },
                        t('maxPrice'),
                        ": ",
                        React.createElement("b", null, money(limit)),
                        React.createElement("input", { "aria-label": t('maxPrice'), type: "range", min: "25000", max: "900000", step: "5000", value: limit, onChange: e => { setPage(0); setLimit(Number(e.target.value)); } })),
                    React.createElement("label", { className: "sort-control" },
                        React.createElement("span", null, t('sort')),
                        React.createElement("select", { id: "sort", value: sort, onChange: e => { setPage(0); setSort(e.target.value); } }, ['popular', 'priceLow', 'priceHigh', 'nameSort'].map(s => React.createElement("option", { key: s, value: s }, t(s)))))),
                React.createElement("p", { className: "result-count", "aria-live": "polite" },
                    t('pageLabel'),
                    " ",
                    page + 1,
                    " \u00B7 ",
                    t('found', { n: filtered.length })),
                React.createElement(ProductStatus, null),
                catalogBusy && React.createElement("p", { role: "status" }, t('loading')),
                catalogError && React.createElement("p", { className: "notice notice-error" }, catalogError),
                !catalogBusy && !catalogError && !loading && !error && !filtered.length && React.createElement("div", { className: "empty-state" },
                    React.createElement(Icon, { name: "search", size: 32 }),
                    React.createElement("h3", null, t('noResults')),
                    React.createElement("p", null, t('noResultsText')),
                    React.createElement("button", { className: "button button-outline", onClick: reset }, t('resetFilters'))),
                React.createElement("div", { className: "product-grid" }, !catalogBusy && !catalogError && filtered.map(product => React.createElement(ProductCard, { key: product.id, product: product, featured: product.featured && category === 'all' && !search && sort === 'popular', onAdd: add }))),
                React.createElement("div", { className: "button-row", style: { marginTop: '24px' } },
                    React.createElement("button", { className: "button button-outline", disabled: page === 0 || catalogBusy, onClick: () => setPage(n => n - 1) },
                        "\u2190 ",
                        t('prevPage')),
                    React.createElement("button", { className: "button button-outline", disabled: !hasNext || catalogBusy, onClick: () => setPage(n => n + 1) },
                        t('nextPage'),
                        " \u2192"))),
            React.createElement(DeliveryAside, null),
            React.createElement(ContactForm, null))));
}
