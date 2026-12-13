import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from './Icon.js';
export function PageTitle({ title, subtitle, tag = 'SARVAR TECH / COLLECTION', children }) {
    return (<section className="page-title container">
        <span className="eyebrow">
            {tag}
        </span>
        <h1>
            {title}<span className="title-dot">
                .
            </span>
        </h1>
        {subtitle && <p>
            {subtitle}
        </p>
        }{children}
    </section>);
}
export function EmptyState({ title, text, icon = 'bag' }) {
    const { t } = useStore();
    return (<div className="empty-state">
        <span className="empty-icon">
            <Icon name={icon} size={38} />
        </span>
        <h2>
            {title}
        </h2>
        <p>
            {text}
        </p>
        <a className="button" href="catalog.html">
            {t('explore')}<Icon name="arrow" />
        </a>
    </div>);
}
export function ProductStatus() {
    const { t, loading, error, retry } = useStore();
    if (loading) return (<div className="loading-state" role="status">
        <span className="spinner" />
        {t('loading')}
    </div>);
    if (error) return (<div className="notice notice-error" role="alert">
        <h2>
            {t('loadError')}
        </h2>
        <code>
            {error}
        </code>
        <button className="button" onClick={retry}>
            {t('retry')}
        </button>
    </div>);
    return null;
}
export function DeliveryAside() {
    const { t } = useStore();
    return (<aside id="delivery" className="sidebar">
        <span className="icon-tile">
            <Icon name="truck" size={27} />
        </span>
        <h2>
            {t('delivery')}
        </h2>
        <p>
            {t('deliveryText')}
        </p>
        <hr />
        <h3>
            {t('support')}
        </h3>
        <p>
            {t('supportText')}
        </p>
        <a className="text-link" href="contact.html">
            {t('contact')}<Icon name="arrow" size={18} />
        </a>
        <div className="sidebar-note">
            <Icon name="code" size={19} />
            <span>
                {t('noPayment')}
            </span>
        </div>
    </aside>);
}
export function Summary({ action = true }) {
    const { t, items, subtotal, shipping, total, money } = useStore();
    return (<aside className="summary">
        <span className="eyebrow">
            YOUR SELECTION
        </span>
        <h2>
            {t('total')}
        </h2>
        <div className="summary-row">
            <span>
                {t('subtotal')}
            </span>
            <span>
                {money(subtotal)}
            </span>
        </div>
        <div className="summary-row">
            <span>
                {t('delivery')}
            </span>
            <span>
                {shipping ? money(shipping) : t('free')}
            </span>
        </div>
        <div className="summary-row summary-total">
            <span>
                {t('total')}
            </span>
            <strong>
                {money(total)}
            </strong>
        </div>
        {action && items.length > 0 && <a className="button full" href="checkout.html">
            {t('checkout')}<Icon name="arrow" />
        </a>
        }
        <p className="small">
            {t('noPayment')}
        </p>
    </aside>);
}
export function Quantity({ item }) {
    const { t, changeQty } = useStore();
    return (<div className="quantity">
        <button type="button" aria-label={`${t('minus') === 'minus' ? '−' : t('minus')} ${item.product.name}`} onClick={() => changeQty(item.id, item.qty - 1)}>
            <Icon name="minus" size={14} />
        </button>
        <output aria-label={t('quantity')}>
            {item.qty}
        </output>
        <button type="button" disabled={item.qty >= 10} aria-label={`+ ${item.product.name}`} onClick={() => changeQty(item.id, item.qty + 1)}>
            <Icon name="plus" size={14} />
        </button>
    </div>);
}
