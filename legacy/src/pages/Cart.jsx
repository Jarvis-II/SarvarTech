import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { EmptyState, PageTitle, ProductStatus, Quantity, Summary } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Cart() {
    const { t, items, money, changeQty, setCart, loading, error } = useStore();
    return (<>
        <PageTitle title={t('cart')} subtitle={t('cartSub')} tag="YOUR PERSONAL COLLECTION" />
        <div className="container section-topless">
            <ProductStatus />
            {!loading && !error && (items.length ? <div className="cart-layout">
                <section className="cart-items" aria-label={t('cart')}>
                    {items.map(item => <article className="cart-item" key={item.id}>
                        <a className="cart-art" href={`product.html?id=${item.id}`}>
                            <img src={item.product.image} alt={item.product.name} width="160" height="125" />
                        </a>
                        <div className="cart-item-info">
                            <small>
                                {t(item.product.category)}
                            </small>
                            <h2>
                                <a href={`product.html?id=${item.id}`}>
                                    {item.product.name}
                                </a>
                            </h2>
                            <span>
                                {money(item.product.price)}
                            </span>
                            <Quantity item={item} />
                        </div>
                        <div className="cart-item-end">
                            <button className="icon-button" aria-label={`${t('remove')} ${item.product.name}`} onClick={() => changeQty(item.id, 0)}>
                                <Icon name="close" size={18} />
                            </button>
                            <strong>
                                {money(item.product.price * item.qty)}
                            </strong>
                        </div>
                    </article>
                    )}
                    <div className="cart-bottom">
                        <a className="text-link" href="catalog.html">
                            ← {t('continue')}
                        </a>
                        <button className="plain-button" onClick={() => { if (confirm(t('clearCartConfirm'))) setCart([]); }}>
                            {t('clearCart')}
                        </button>
                    </div>
                </section>
                <Summary />
            </div>
                : <EmptyState title={t('emptyCart')} text={t('emptyCartText')} />
            )}
        </div>
    </>);
}
