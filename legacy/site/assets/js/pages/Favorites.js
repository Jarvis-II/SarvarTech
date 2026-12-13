// Source: src/pages/Favorites.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { EmptyState, PageTitle, ProductStatus } from '../components/Shared.js';
import ProductCard from '../components/ProductCard.js';
export default function Favorites() {
    const { t, products, favorites, add, loading, error } = useStore();
    const selected = products.filter(p => favorites.includes(p.id));
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('favorites'), subtitle: t('emptyFavoritesText') }),
        React.createElement("section", { className: "container section-topless" },
            React.createElement(ProductStatus, null),
            !loading && !error && (!selected.length ? React.createElement(EmptyState, { title: t('emptyFavorites'), text: t('emptyFavoritesText'), icon: "heart" })
                : React.createElement("div", { className: "favorites-grid" }, selected.map(p => React.createElement(ProductCard, { key: p.id, product: p, onAdd: add })))))));
}
