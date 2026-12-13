// Source: src/pages/About.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from '../components/Icon.js';
export default function About() {
    const { t } = useStore();
    return (React.createElement(React.Fragment, null,
        React.createElement("section", { className: "container about-hero" },
            React.createElement("div", null,
                React.createElement("span", { className: "eyebrow" }, "HELLO, WE ARE SARVAR TECH"),
                React.createElement("h1", null,
                    t('aboutTitle'),
                    React.createElement("br", null),
                    React.createElement("em", null, t('aboutAccent'))),
                React.createElement("p", null, t('aboutText')),
                React.createElement("a", { className: "button", href: "catalog.html" },
                    t('explore'),
                    React.createElement(Icon, { name: "arrow" }))),
            React.createElement("div", { className: "about-mark" },
                React.createElement("img", { src: "assets/images/mark.svg", alt: "SARVAR TECH", width: "180", height: "180" }),
                React.createElement("span", null, "IDEAS. CODE. TECHNOLOGY."))),
        React.createElement("section", { className: "benefits container" }, [1, 2, 3].map(n => React.createElement("article", { key: n },
            React.createElement("span", { className: "benefit-number" },
                "0",
                n),
            React.createElement("h2", null, t('principle' + n)),
            React.createElement("p", null, t('principle' + n + 'Text'))))),
        React.createElement("section", { className: "container author-card" },
            React.createElement("span", { className: "author-avatar" }, "SK"),
            React.createElement("div", null,
                React.createElement("span", { className: "eyebrow" }, "CREATED BY"),
                React.createElement("h2", null, t('author')),
                React.createElement("p", null, t('student'))),
            React.createElement("a", { href: "lab.html", className: "button button-outline" },
                t('lab'),
                React.createElement(Icon, { name: "code" }))),
        React.createElement("section", { className: "container privacy-panel" },
            React.createElement("h2", null, t('privacy')),
            React.createElement("p", null, t('privacyText')),
            React.createElement("p", null, t('footerNote')))));
}
