import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from '../components/Icon.js';
export default function About() {
    const { t } = useStore();
    return (<>
        <section className="container about-hero">
            <div>
                <span className="eyebrow">
                    HELLO, WE ARE SARVAR TECH
                </span>
                <h1>
                    {t('aboutTitle')}<br />
                    <em>
                        {t('aboutAccent')}
                    </em>
                </h1>
                <p>
                    {t('aboutText')}
                </p>
                <a className="button" href="catalog.html">
                    {t('explore')}<Icon name="arrow" />
                </a>
            </div>
            <div className="about-mark">
                <img src="assets/images/mark.svg" alt="SARVAR TECH" width="180" height="180" />
                <span>
                    IDEAS. CODE. TECHNOLOGY.
                </span>
            </div>
        </section>
        <section className="benefits container">
            {[1, 2, 3].map(n => <article key={n}>
                <span className="benefit-number">
                    0{n}
                </span>
                <h2>
                    {t('principle' + n)}
                </h2>
                <p>
                    {t('principle' + n + 'Text')}
                </p>
            </article>
            )}
        </section>
        <section className="container author-card">
            <span className="author-avatar">
                SK
            </span>
            <div>
                <span className="eyebrow">
                    CREATED BY
                </span>
                <h2>
                    {t('author')}
                </h2>
                <p>
                    {t('student')}
                </p>
            </div>
            <a href="lab.html" className="button button-outline">
                {t('lab')}<Icon name="code" />
            </a>
        </section>
        <section className="container privacy-panel">
            <h2>
                {t('privacy')}
            </h2>
            <p>
                {t('privacyText')}
            </p>
            <p>
                {t('footerNote')}
            </p>
        </section>
    </>);
}
