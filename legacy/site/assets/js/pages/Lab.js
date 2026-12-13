// Source: src/pages/Lab.jsx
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
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('lab'), subtitle: t('labSub'), tag: "HTML5 / CSS / RESPONSIVE DESIGN" }),
        React.createElement("div", { className: "container lab-content" },
            React.createElement("p", { className: "lead" }, t('labIntro')),
            React.createElement("div", { className: "lab-status" },
                React.createElement("span", null,
                    React.createElement("i", { className: "status-dot" }),
                    "React ",
                    window.React.version),
                React.createElement("span", null,
                    t('labViewport'),
                    ": ",
                    React.createElement("b", null,
                        width,
                        " px")),
                React.createElement("span", null,
                    t('cart'),
                    ": ",
                    count),
                React.createElement("a", { href: "dom.html" }, "DOM + Fetch \u2197")),
            React.createElement("section", { className: "lab-cards" }, examples.map(([name, text, file, code]) => React.createElement("article", { key: name },
                React.createElement("span", { className: "eyebrow" }, "IMPLEMENTATION"),
                React.createElement("h2", null, name),
                React.createElement("p", null, t(text)),
                React.createElement("code", { className: "source-path" }, file),
                React.createElement("pre", null,
                    React.createElement("code", null, code))))),
            React.createElement("section", { className: "box-lab" },
                React.createElement("div", null,
                    React.createElement("span", { className: "eyebrow" }, "LIVE EXPERIMENT"),
                    React.createElement("h2", null, t('labBox')),
                    React.createElement("p", null, t('labBoxText')),
                    React.createElement("label", { className: "checkbox-field" },
                        React.createElement("input", { type: "checkbox", checked: borderBox, onChange: event => setBorderBox(event.target.checked) }),
                        React.createElement("span", null, "box-sizing: border-box")),
                    React.createElement("p", null, "width: 220 px \u00B7 padding: 16 px \u00B7 border: 2 px \u00B7 margin: 12 px"),
                    React.createElement("strong", null,
                        "getBoundingClientRect().width = ",
                        measurement,
                        " px")),
                React.createElement("div", { className: "box-stage" },
                    React.createElement("div", { ref: box, className: "box-demo", style: { boxSizing: borderBox ? 'border-box' : 'content-box' } },
                        "content",
                        React.createElement("br", null),
                        "+ padding + border"))),
            React.createElement("section", { className: "lab-speech" },
                React.createElement("span", { className: "eyebrow" }, "EXPLAIN YOUR WORK"),
                React.createElement("h2", null, t('labDefense')),
                React.createElement("p", null, t('labSpeech')),
                React.createElement("div", { className: "button-row" },
                    React.createElement("a", { className: "button", href: "catalog.html" },
                        t('catalog'),
                        React.createElement(Icon, { name: "arrow" })),
                    React.createElement("a", { className: "button button-outline", href: "contact.html#contact" }, t('wholesale')),
                    React.createElement("a", { className: "button button-outline", href: "dom.html" }, t('labDom')),
                    React.createElement("a", { className: "button button-outline", href: "budget.html" }, "10-\u043D\u04B1\u0441\u049B\u0430: \u0411\u044E\u0434\u0436\u0435\u0442 \u0435\u0441\u0435\u0431\u0456"))),
            React.createElement("p", { className: "notice" }, t('labLimits')))));
}
