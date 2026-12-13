import React, { useEffect, useRef, useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { PageTitle } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Lab() {
    const { t, count } = useStore();
    const [width, setWidth] = useState(innerWidth);
    const [borderBox, setBorderBox] = useState(true);
    const [measurement, setMeasurement] = useState(0);
    const box = useRef(null);
    useEffect(() => {
        function resize() { setWidth(innerWidth); }
        addEventListener('resize', resize);
        return () => removeEventListener('resize', resize);
    }, []);
    useEffect(() => { setMeasurement(box.current?.getBoundingClientRect().width || 0); }, [borderBox, width]);
    const examples = [
        ['HTML5', 'labSemanticText', 'src/components/Header.jsx + Footer.jsx', '<header><nav>…</nav></header>\n<main><section>…</section><aside>…</aside></main>\n<footer><address>…</address></footer>'],
        ['Flexbox', 'labFlexText', 'site/assets/css/layout.css', '.header-inner { display: flex; }\n.card { display: flex; flex-direction: column; }\n.card-purchase { margin-top: auto; }'],
        ['CSS Grid', 'labGridText', 'site/assets/css/layout.css', '.product-grid {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n}'],
        ['Mobile-first', 'labResponsiveText', 'site/assets/css/layout.css', '@media (min-width: 768px) { … }\n@media (min-width: 1024px) { … }'],
        ['HTML5 form', 'labFormText', 'src/components/ContactForm.jsx', '<input type="email" required />\n<input type="tel" required />\n<input type="number" min="10" required />\n<input type="date" required />'],
        ['React', 'labReactText', 'src/lib/store.jsx + ProductCard.jsx', 'const [products, setProducts] = useState([]);\nuseEffect(() => { loadProducts(); }, []);\n<ProductCard product={product} onAdd={add} />'],
    ];
    return (<>
        <PageTitle title={t('lab')} subtitle={t('labSub')} tag="HTML5 / CSS / RESPONSIVE DESIGN" />
        <div className="container lab-content">
            <p className="lead">
                {t('labIntro')}
            </p>
            <div className="lab-status">
                <span>
                    <i className="status-dot" />
                    React {window.React.version}
                </span>
                <span>
                    {t('labViewport')}: <b>
                        {width} px
                    </b>
                </span>
                <span>
                    {t('cart')}: {count}
                </span>
                <a href="dom.html">
                    DOM + Fetch ↗
                </a>
            </div>
            <section className="lab-cards">
                {examples.map(([name, text, file, code]) => <article key={name}>
                    <span className="eyebrow">
                        IMPLEMENTATION
                    </span>
                    <h2>
                        {name}
                    </h2>
                    <p>
                        {t(text)}
                    </p>
                    <code className="source-path">
                        {file}
                    </code>
                    <pre>
                        <code>
                            {code}
                        </code>
                    </pre>
                </article>
                )}
            </section>
            <section className="box-lab">
                <div>
                    <span className="eyebrow">
                        LIVE EXPERIMENT
                    </span>
                    <h2>
                        {t('labBox')}
                    </h2>
                    <p>
                        {t('labBoxText')}
                    </p>
                    <label className="checkbox-field">
                        <input type="checkbox" checked={borderBox} onChange={event => setBorderBox(event.target.checked)} />
                        <span>
                            box-sizing: border-box
                        </span>
                    </label>
                    <p>
                        width: 220 px · padding: 16 px · border: 2 px · margin: 12 px
                    </p>
                    <strong>
                        getBoundingClientRect().width = {measurement} px
                    </strong>
                </div>
                <div className="box-stage">
                    <div ref={box} className="box-demo" style={{ boxSizing: borderBox ? 'border-box' : 'content-box' }}>
                        content<br />
                        + padding + border
                    </div>
                </div>
            </section>
            <section className="lab-speech">
                <span className="eyebrow">
                    EXPLAIN YOUR WORK
                </span>
                <h2>
                    {t('labDefense')}
                </h2>
                <p>
                    {t('labSpeech')}
                </p>
                <div className="button-row">
                    <a className="button" href="catalog.html">
                        {t('catalog')}<Icon name="arrow" />
                    </a>
                    <a className="button button-outline" href="contact.html#contact">
                        {t('wholesale')}
                    </a>
                    <a className="button button-outline" href="dom.html">
                        {t('labDom')}
                    </a>
                    <a className="button button-outline" href="budget.html">
                        10-нұсқа: Бюджет есебі
                    </a>
                </div>
            </section>
            <p className="notice">
                {t('labLimits')}
            </p>
        </div>
    </>);
}
