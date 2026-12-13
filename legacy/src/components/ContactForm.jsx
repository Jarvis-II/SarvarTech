import React, { useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE, localDate } from '../lib/config.js';
import { post } from '../lib/api.js';
import Icon from './Icon.js';
export default function ContactForm() {
    const { t, products, loading, error } = useStore();
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);
    async function handleSubmit(event) {
        event.preventDefault();
        if (busy) return;
        const data = Object.fromEntries(new FormData(event.currentTarget));
        if (data.website) return;
        setBusy(true); setResult(null);
        try {
            const saved = await post('/orders', {name:data.name,email:data.email,phone:data.phone,product_id:Number(data.product_id),quantity:Number(data.volume),date:data.date,comment:data.comment});
            setResult({id:saved.id});
            alert(`${t('orderNumber')}: ${saved.id}`);
        } catch(e) { setResult({error:e.message}); }
        finally { setBusy(false); }
    }
    return (<section id="contact" className="contact-section">
        <div className="contact-copy">
            <span className="eyebrow">
                FOR TEAMS & BIG IDEAS
            </span>
            <h2>
                {t('wholesale')}<span className="title-dot">
                    .
                </span>
            </h2>
            <p>
                {t('wholesaleText')}
            </p>
            <a className="text-link" href={`mailto:${STORE.email}`}>
                <Icon name="mail" />
                {STORE.email}
            </a>
        </div>
        <form className="contact-form form-grid" onSubmit={handleSubmit}>
            <div className="field">
                <label htmlFor="bulk-name">
                    {t('organization')}
                </label>
                <input id="bulk-name" name="name" type="text" required minLength="2" maxLength="100" autoComplete="name" />
            </div>
            <div className="field">
                <label htmlFor="bulk-email">
                    {t('email')}
                </label>
                <input id="bulk-email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="field">
                <label htmlFor="bulk-phone">
                    {t('phone')}
                </label>
                <input id="bulk-phone" name="phone" type="tel" required pattern="[+0-9\(\)\s\-]{7,25}" placeholder="+7 7XX XXX XX XX" autoComplete="tel" />
            </div>
            <div className="field">
                <label htmlFor="bulk-volume">
                    {t('volume')}
                </label>
                <input id="bulk-volume" name="volume" type="number" min="10" max="10000" step="1" required />
            </div>
            <div className="field span-two">
                <label htmlFor="bulk-product">{t('chooseProduct')}</label>
                <select id="bulk-product" name="product_id" required defaultValue="">
                    <option value="" disabled>{t('chooseProduct')}</option>
                    {products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
            </div>
            <div className="field span-two">
                <label htmlFor="bulk-date">
                    {t('date')}
                </label>
                <input id="bulk-date" name="date" type="date" min={localDate()} required />
            </div>
            <div className="field span-two">
                <label htmlFor="bulk-comment">
                    {t('comment')} <small>
                        ({t('optional')})
                    </small>
                </label>
                <textarea id="bulk-comment" name="comment" rows="3" maxLength="1000" />
            </div>
            <div className="honeypot" aria-hidden="true">
                <label htmlFor="bulk-website">
                    Website
                </label>
                <input id="bulk-website" name="website" tabIndex="-1" autoComplete="off" />
            </div>
            <label className="checkbox-field span-two">
                <input type="checkbox" required name="consent" />
                <span>
                    {t('consent')}
                </span>
            </label>
            <div className="span-two">
                <button className="button" type="submit" disabled={busy || loading || !!error || !products.length}>
                    {busy ? t('sending') : t('submitInquiry')}<Icon name="arrow" />
                </button>
            </div>
            {result && <div className={`notice span-two ${result.id ? 'notice-success' : 'notice-error'}`} role="status">
                {result.id ? `${t('dbSaved')} · ${t('orderNumber')}: ${result.id}` : result.error}
            </div>}
        </form>
    </section>);
}
