import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { EmptyState, PageTitle, ProductStatus } from '../components/Shared.js';
import ProductCard from '../components/ProductCard.js';
export default function Favorites() {
    const { t, products, favorites, add, loading, error } = useStore();
    const selected = products.filter(p => favorites.includes(p.id));
    return (<>
        <PageTitle title={t('favorites')} subtitle={t('emptyFavoritesText')} />
        <section className="container section-topless">
            <ProductStatus />
            {!loading && !error && (!selected.length ? <EmptyState title={t('emptyFavorites')} text={t('emptyFavoritesText')} icon="heart" />
                : <div className="favorites-grid">
                    {selected.map(p => <ProductCard key={p.id} product={p} onAdd={add} />
                    )}
                </div>
            )}
        </section>
    </>);
}
