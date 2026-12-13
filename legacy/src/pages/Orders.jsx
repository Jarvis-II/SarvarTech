import React, { useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { readStorage, writeStorage } from '../lib/config.js';
import { downloadOrder, gmailLink } from '../lib/email.js';
import { EmptyState, PageTitle } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Orders() {
    const { t, money, lang } = useStore();
    const [orders, setOrders] = useState(() => {
        const stored = readStorage('orders', []);
        return Array.isArray(stored) ? stored.filter(o => o.id && o.customer && Array.isArray(o.items) && Number.isFinite(o.total)) : [];
    });
    const statusKeys = { accepted: 'dbSaved', pending: 'pending', activation: 'activationStatus', redirected: 'redirected' };
    return (<>
        <PageTitle title={t('orders')} subtitle={t('historyNote')} />
        <section className="container section-topless">
            {orders.length ? <>
                <div className="order-list">
                    {orders.map(order => <article className="order-history-card" key={order.id}>
                        <div className="order-heading">
                            <div>
                                <span className="eyebrow">
                                    {order.id}
                                </span>
                                <h2>
                                    {money(order.total)}
                                </h2>
                                <small>
                                    {new Date(order.created).toLocaleString(lang === 'kk' ? 'kk-KZ' : lang)}
                                </small>
                            </div>
                            <span className={`status-badge ${order.status === 'accepted' ? 'success' : ''}`}>
                                {t(order.dbIds ? 'dbSaved' : order.status === 'accepted' ? 'serviceAccepted' : statusKeys[order.status] || 'pending')}
                            </span>
                        </div>
                        <p>
                            {order.items.map(item => `${item.name} × ${item.qty}`).join(' · ')}
                        </p>
                        <details>
                            <summary>
                                {t('details')}
                            </summary>
                            <p>
                                {order.customer.name} · {order.customer.email}
                            </p>
                            <p>
                                {order.customer.city} · {order.customer.address}
                            </p>
                        </details>
                        <div className="button-row">
                            <button className="button button-outline button-small" onClick={() => downloadOrder(order)}>
                                <Icon name="download" />
                                {t('downloadOrder')}
                            </button>
                            <a className="text-link" href={gmailLink(order)} target="_blank" rel="noopener noreferrer">
                                {t('openGmail')} ↗
                            </a>
                        </div>
                        <small>
                            {t('manualNote')}
                        </small>
                    </article>
                    )}
                </div>
                <button className="plain-button" onClick={() => { if (confirm(t('clearConfirm'))) { writeStorage('orders', []); setOrders([]); } }}>
                    {t('clearHistory')}
                </button>
            </>
                : <EmptyState title={t('noOrders')} text={t('emptyCartText')} icon="history" />
            }
        </section>
    </>);
}
