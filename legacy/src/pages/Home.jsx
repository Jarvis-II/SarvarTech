import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import ProductCard from '../components/ProductCard.js';
import { ProductStatus } from '../components/Shared.js';
import Icon from '../components/Icon.js';
const categoryArt = { phones: 'phone-sage', laptops: 'laptop-silver', tablets: 'tablet-lilac', audio: 'headphones-cream', wearables: 'watch', accessories: 'keyboard' };
export default function Home() {
    const { t, products, add } = useStore();
    return (<>
        <section className="hero container" aria-labelledby="hero-title">
            <div className="hero-copy">
                <span className="eyebrow">
                    <span className="status-dot" />
                    {t('heroTag')}
                </span>
                <h1 id="hero-title">
                    {t('heroTitle')}<br />
                    <em>
                        {t('heroAccent')}
                    </em>
                </h1>
                <p>
                    {t('heroText')}
                </p>
                <div className="hero-actions">
                    <a href="catalog.html" className="button">
                        {t('explore')}<Icon name="arrow" />
                    </a>
                    <a href="compare.html" className="text-link">
                        {t('compare')}<Icon name="compare" />
                    </a>
                </div>
                <div className="hero-foot">
                    <span className="mini-stack">
                        <span>
                            01
                        </span>
                        <span>
                            02
                        </span>
                        <span>
                            03
                        </span>
                    </span>
                    <small>
                        {t('heroNote')}
                    </small>
                </div>
            </div>
            <div className="hero-scene" aria-label="SARVAR TECH collection">
                <div className="scene-grid" />
                <span className="scene-word">
                    TECH<br />
                    IN YOU.
                </span>
                <span className="scene-orbit" />
                <img className="hero-laptop" src="assets/images/laptop-silver.svg" alt="Airbook 14" width="640" height="500" fetchPriority="high" />
                <img className="hero-phone" src="assets/images/phone-sage.svg" alt="Sarvar Phone Pro" width="640" height="500" />
                <div className="scene-label">
                    <span>
                        <i />
                        SARVAR SELECT
                    </span>
                    <b>
                        Made for your everyday.
                    </b>
                    <a href="product.html?id=1" aria-label={t('details')}>
                        <Icon name="arrow" />
                    </a>
                </div>
                <span className="scene-corner">
                    01 / 12
                </span>
            </div>
        </section>
        <section className="category-section container" aria-label={t('catalog')}>
            {Object.entries(categoryArt).map(([category, art]) => <a className="category-card" key={category} href={`catalog.html?category=${category}`}>
                <img src={`assets/images/${art}.svg`} alt="" width="140" height="110" />
                <span>
                    {t(category)}
                </span>
                <Icon name="arrow" size={16} />
            </a>
            )}
        </section>
        <section className="section container">
            <div className="section-heading">
                <div>
                    <span className="eyebrow">
                        CURATED, NOT COMPLICATED
                    </span>
                    <h2>
                        {t('collection')}
                    </h2>
                    <p>
                        {t('collectionSub')}
                    </p>
                </div>
                <a className="text-link" href="catalog.html">
                    {t('viewAll')}<Icon name="arrow" />
                </a>
            </div>
            <ProductStatus />
            <div className="home-grid">
                {products.slice(0, 3).map(product => <ProductCard key={product.id} product={product} onAdd={add} />
                )}
            </div>
        </section>
        <section className="editorial container">
            <div>
                <span className="eyebrow">
                    MAKE ROOM FOR IDEAS
                </span>
                <h2>
                    {t('pickSetup')}<br />
                    <em>
                        {t('pickSetupAccent')}
                    </em>
                </h2>
                <p>
                    {t('setupText')}
                </p>
                <a className="button" href="catalog.html?category=accessories">
                    {t('buildSet')}<Icon name="arrow" />
                </a>
            </div>
            <div className="editorial-art">
                <img src="assets/images/keyboard.svg" alt="Type Board" width="640" height="500" />
                <img src="assets/images/mouse.svg" alt="Arc Mouse" width="640" height="500" />
            </div>
        </section>
        <section className="benefits container">
            {[1, 2, 3].map((number, i) => <article key={number}>
                <span className="benefit-number">
                    0{number}
                </span>
                <Icon name={['search', 'phone', 'code'][i]} size={26} />
                <h3>
                    {t('principle' + number)}
                </h3>
                <p>
                    {t('principle' + number + 'Text')}
                </p>
            </article>
            )}
        </section>
    </>);
}
