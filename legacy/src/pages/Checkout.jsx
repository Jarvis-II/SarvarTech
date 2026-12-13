import React, { useRef, useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE, localDate, readStorage, writeStorage } from '../lib/config.js';
import { createOrder, downloadOrder, gmailLink, saveOrder } from '../lib/email.js';
import { post } from '../lib/api.js';
import { EmptyState, PageTitle, ProductStatus, Summary } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export function OrderResult({ order, detail = '', onRetry, busy = false }) {
    const { t } = useStore();
    const accepted = order.status === 'accepted';
    return (<section className={`order-result notice ${accepted ? 'notice-success' : 'notice-error'}`} aria-live="polite">
        <span className="eyebrow">
            {t('orderNumber')}: {order.id}{order.dbIds?.length ? ` / DB #${order.dbIds.join(', #')}` : ''}
        </span>
        <h2>
            {t(accepted ? 'dbSaved' : 'notConfirmed')}
        </h2>
        {!accepted && <p>
            {t('networkError')} {t('retryWarning')}
        </p>
        }
        <div className="button-row">
            {!accepted && onRetry && <button className="button" type="button" disabled={busy} onClick={() => onRetry(order)}>
                {busy ? t('sending') : t('retry')}
            </button>
            }
            <button className="button button-outline" type="button" onClick={() => downloadOrder(order)}>
                <Icon name="download" />
                {t('downloadOrder')}
            </button>
        </div>
        {accepted && <p>
            <a className="text-link" href={gmailLink(order)} target="_blank" rel="noopener noreferrer">
                {t('openGmail')} ↗
            </a>
            <br />
            <small>
                {t('manualNote')}
            </small>
        </p>
        }
        <a className="text-link" href="orders.html">
            {t('orderLink')}<Icon name="arrow" size={18} />
        </a>
        {detail && <details>
            <summary>
                {t('technical')}
            </summary>
            <code>
                {detail}
            </code>
        </details>
        }
    </section>);
}
export default function Checkout() {
    const { t, items, total, shipping, lang, loading, error, setCart, money, setToast } = useStore();
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);
    const [detail, setDetail] = useState('');
    const previous = useRef(null);
    const [draft] = useState(() => readStorage('checkout-draft', {}));
    async function send(order) {
        if (busy) return;
        setBusy(true); setDetail(''); setResult(null);
        try {
            const saved = await post('/orders/checkout',{reference:order.id,customer:order.customer,items:order.items.map(i=>({id:i.id,qty:i.qty}))});
            const updated={...order,status:'accepted',dbIds:saved.orders.map(o=>o.id),total:saved.total,shipping:saved.shipping,items:saved.orders.map(o=>({id:o.product_id,name:o.product_snapshot,qty:o.quantity,price:o.unit_price}))};
            if (!saveOrder(updated)) setToast(t('storageError'));
            setResult(updated); setDetail(`${t('orderNumber')}: ${updated.dbIds.join(', ')}`);
            setCart([]); writeStorage('checkout-draft', {});
        } catch(e){setResult({...order,status:'pending'});setDetail(e.message);}
        finally {setBusy(false);}
    }
    function handleSubmit(event) {
        event.preventDefault();
        if (busy || !items.length) return;
        const customer = Object.fromEntries(new FormData(event.currentTarget));
        if (customer.website) return;
        delete customer.website;
        const signature = JSON.stringify({ customer, items: items.map(i => [i.id, i.qty, i.product.price]), total });
        if (previous.current?.signature !== signature) previous.current = {
            signature, order: createOrder(customer, items, total, shipping, lang),
        };
        send(previous.current.order);
    }
    function saveDraft(event) {
        writeStorage('checkout-draft', Object.fromEntries(new FormData(event.currentTarget)));
    }
    const fields = [
        ['name', 'fullName', 'text', 'name'], ['email', 'email', 'email', 'email'],
        ['phone', 'phone', 'tel', 'tel'], ['city', 'city', 'text', 'address-level2'],
        ['address', 'address', 'text', 'street-address'], ['date', 'date', 'date', 'off'],
    ];
    return (<>
        <PageTitle title={t('checkout')} subtitle={t('checkoutSub')} tag="ONE LAST STEP" />
        <div className="container section-topless">
            <ProductStatus />
            {result && <OrderResult order={result} detail={detail} onRetry={send} busy={busy} />
            }
            {!loading && !error && !result?.status?.includes('accepted') && (items.length ? <div className="cart-layout checkout-layout">
                <form id="checkout-form" className="checkout-form" onSubmit={handleSubmit} onChange={saveDraft}>
                    <span className="eyebrow">
                        01 / YOUR DETAILS
                    </span>
                    <h2>
                        {t('customer')}
                    </h2>
                    <div className="form-grid">
                        {fields.map(([name, label, type, autoComplete]) => <div className={`field ${name === 'address' ? 'span-two' : ''}`} key={name}>
                            <label htmlFor={`customer-${name}`}>
                                {t(label)}
                            </label>
                            <input id={`customer-${name}`} name={name} type={type} autoComplete={autoComplete} required defaultValue={draft[name] || ''}
                                min={type === 'date' ? localDate() : undefined} minLength={type === 'text' ? 2 : undefined} maxLength={type === 'text' ? 200 : undefined}
                                pattern={type === 'tel' ? '[+0-9\\(\\)\\s\\-]{7,25}' : undefined} placeholder={type === 'tel' ? '+7 7XX XXX XX XX' : undefined} />
                        </div>
                        )}
                        <div className="field span-two">
                            <label htmlFor="customer-comment">
                                {t('comment')} <small>
                                    ({t('optional')})
                                </small>
                            </label>
                            <textarea id="customer-comment" name="comment" rows="3" maxLength="1000" defaultValue={draft.comment || ''} />
                        </div>
                        <div className="honeypot" aria-hidden="true">
                            <label htmlFor="customer-website">
                                Website
                            </label>
                            <input id="customer-website" name="website" tabIndex="-1" autoComplete="off" />
                        </div>
                        <label className="checkbox-field span-two">
                            <input name="consent" type="checkbox" required />
                            <span>
                                {t('consent')}
                            </span>
                        </label>
                    </div>
                    <p className="receiver">
                        <Icon name="mail" size={17} />
                        {t('receiver')}: <b>
                            {STORE.email}
                        </b>
                    </p>
                    <button type="submit" className="button full" disabled={busy}>
                        {busy ? <>
                            <span className="spinner" />
                            {t('sending')}
                        </>
                            : <>
                                {t('submitOrder')}<Icon name="arrow" />
                            </>
                        }
                    </button>
                    <p className="small">
                        {t('noPayment')}
                    </p>
                </form>
                <div className="checkout-side">
                    <section className="checkout-preview">
                        <span className="eyebrow">
                            02 / YOUR SELECTION
                        </span>
                        <h2>
                            {t('cart')}
                        </h2>
                        {items.map(item => <div className="mini-item" key={item.id}>
                            <img src={item.product.image} alt="" width="74" height="58" />
                            <span>
                                {item.product.name}<small>
                                    × {item.qty}
                                </small>
                            </span>
                            <b>
                                {money(item.product.price * item.qty)}
                            </b>
                        </div>
                        )}
                    </section>
                    <Summary action={false} />
                </div>
            </div>
                : <EmptyState title={t('emptyCart')} text={t('emptyCartText')} />
            )}
            <details className="privacy-details">
                <summary>
                    {t('privacy')}
                </summary>
                <p>
                    {t('privacyText')}
                </p>
            </details>
        </div>
    </>);
}
