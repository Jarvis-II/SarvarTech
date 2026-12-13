import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { ProductStatus, EmptyState } from '../components/Shared.js';
import ProductCard from '../components/ProductCard.js';
import Icon from '../components/Icon.js';
export default function Product() {
    const { t, lang, money, products, loading, error, add, favorite, favorites, compareProduct } = useStore();
    const product = products.find(item => item.id === Number(new URLSearchParams(location.search).get('id')));
    if (loading || error) return (<div className="container section">
        <ProductStatus />
    </div>);
    if (!product) return (<EmptyState title={t('pageMissing')} text={t('noResultsText')} />);
    return (<>
        <section className="container product-detail">
            <a className="text-link breadcrumb" href="catalog.html">
                ← {t('catalog')} / {t(product.category)}
            </a>
            <div className={`detail-art tone-${product.category}`}>
                <img src={product.image} alt={product.name} width="640" height="500" />
            </div>
            <div className="detail-info">
                <span className="eyebrow">
                    SARVAR SELECT / {String(product.id).padStart(2, '0')}
                </span>
                <h1>
                    {product.name}
                </h1>
                <p>
                    {product.description[lang]}
                </p>
                <span className="model-label">
                    <span className="status-dot" />
                    {t('stock')}
                </span>
                <strong className="detail-price">
                    {money(product.price)}
                </strong>
                <div className="button-row">
                    <button className="button" data-add={product.id} onClick={() => add(product.id)}>
                        <Icon name="bag" />
                        {t('add')}
                    </button>
                    <button className="icon-button bordered" aria-label={t('saveFavorite')} aria-pressed={favorites.includes(product.id)} onClick={() => favorite(product.id)}>
                        <Icon name="heart" />
                    </button>
                    <button className="icon-button bordered" aria-label={t('addCompare')} onClick={() => compareProduct(product.id)}>
                        <Icon name="compare" />
                    </button>
                </div>
                <dl className="spec-list">
                    {Object.entries(product.specs).map(([key, value]) => <div key={key}>
                        <dt>
                            {t(key)}
                        </dt>
                        <dd>
                            {value}
                        </dd>
                    </div>
                    )}<div>
                        <dt>
                            {t('color')}
                        </dt>
                        <dd>
                            {product.color}
                        </dd>
                    </div>
                </dl>
                <p className="small">
                    {t('footerNote')}
                </p>
            </div>
        </section>
        <section className="container section">
            <div className="section-heading">
                <h2>
                    {t('related')}
                </h2>
            </div>
            <div className="home-grid">
                {products.filter(p => p.id !== product.id).slice(0, 3).map(p => <ProductCard key={p.id} product={p} onAdd={add} />
                )}
            </div>
        </section>
    </>);
}
