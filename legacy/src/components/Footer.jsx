import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE } from '../lib/config.js';
import { Logo } from './Header.js';
export default function Footer() {
    const { t } = useStore();
    return (<footer className="site-footer">
        <div className="container footer-grid">
            <div>
                <Logo />
                <p>
                    {t('footerTag')}
                </p>
                <p className="small">
                    {t('footerNote')}
                </p>
            </div>
            <div>
                <h2>
                    {t('links')}
                </h2>
                <a href="catalog.html">
                    {t('catalog')}
                </a>
                <a href="cart.html">
                    {t('cart')}
                </a>
                <a href="orders.html">
                    {t('orders')}
                </a>
            </div>
            <div>
                <h2>
                    {t('resources')}
                </h2>
                <a href="manager.html">{t('manager')}</a>
                <a href="lab.html">
                    {t('lab')}
                </a>
                <a href="budget.html">
                    {t('budget')}
                </a>
                <a href="dom.html">
                    DOM + Fetch
                </a>
                <a href="about.html">
                    {t('about')}
                </a>
            </div>
            <address>
                <h2>
                    {t('contact')}
                </h2>
                <a href={`mailto:${STORE.email}`}>
                    {STORE.email}
                </a>
                <span>
                    {t('location')}
                </span>
                <span>{t('phone')}: {STORE.phone || t('notProvided')}</span>
                <small>
                    {t('author')}
                </small>
            </address>
        </div>
        <div className="container footer-bottom">
            <small>
                {t('copyright')}
            </small>
            <span>
                DESIGNED AROUND YOU ↗
            </span>
        </div>
    </footer>);
}
