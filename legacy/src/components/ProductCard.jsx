import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from './Icon.js';
// props: product, onAdd және featured. Карточканың жеке, қайта қолданылатын компоненті.
export default function ProductCard({ product, onAdd, featured = false }) {
    const { t, money, lang, favorites, favorite, compare, compareProduct } = useStore();
    return (<article className={`card${featured ? ' card--featured' : ''}`} data-product={product.id}>
        <div className={`product-art tone-${product.category}`}>
            {featured && <span className="badge">
                {t('featured')}
            </span>
            }
            <div className="card-tools">
                <button type="button" className={`icon-button${favorites.includes(product.id) ? ' selected' : ''}`}
                    aria-label={favorites.includes(product.id) ? t('removeFavorite') : t('saveFavorite')}
                    aria-pressed={favorites.includes(product.id)} onClick={() => favorite(product.id)}>
                    <Icon name="heart" />
                </button>
                <button type="button" className={`icon-button${compare.includes(product.id) ? ' selected' : ''}`}
                    aria-label={t('addCompare')} aria-pressed={compare.includes(product.id)} onClick={() => compareProduct(product.id)}>
                    <Icon name="compare" />
                </button>
            </div>
            <a href={`product.html?id=${product.id}`} tabIndex={-1} aria-hidden="true">
                <img src={product.image} alt={product.name} loading="lazy" width="640" height="500" />
            </a>
        </div>
        <div className="card-content">
            <span className="eyebrow muted">
                {t(product.category)} <span>
                    / {String(product.id).padStart(2, '0')}
                </span>
            </span>
            <h3>
                <a href={`product.html?id=${product.id}`}>
                    {product.name}
                </a>
            </h3>
            <p className="card-description">
                {featured ? product.description[lang] : `${product.color} · ${product.specs.memory !== '—' ? product.specs.memory : product.specs.connection}`}
            </p>
            <div className="card-purchase">
                <strong>
                    {money(product.price)}
                </strong>
                <button type="button" className="button button-small add-button" data-add={product.id}
                    onClick={() => onAdd(product.id)}>
                    <Icon name="plus" size={16} />
                    <span>
                        {t('add')}
                    </span>
                </button>
            </div>
        </div>
    </article>);
}
