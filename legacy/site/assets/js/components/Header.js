// Source: src/components/Header.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from './Icon.js';
export function Logo() {
    return (React.createElement("a", { className: "brand", href: "index.html", "aria-label": "SARVAR TECH \u2014 Home" },
        React.createElement("img", { src: "assets/images/mark.svg", alt: "", width: "36", height: "36" }),
        React.createElement("span", null,
            "SARVAR",
            React.createElement("span", { className: "brand-thin" }, "TECH"),
            React.createElement("small", null, "PERSONAL TECH COLLECTION"))));
}
export default function Header({ page }) {
    const { t, count, lang, setLanguage, theme, setTheme, favorites, compare } = useStore();
    return (React.createElement(React.Fragment, null,
        React.createElement("a", { className: "skip-link", href: "#main" }, t('skip')),
        React.createElement("div", { className: "announcement" },
            React.createElement("div", { className: "container" },
                React.createElement("span", null, t('announcement')),
                React.createElement("span", null, t('location')))),
        React.createElement("header", { className: "site-header" },
            React.createElement("div", { className: "container header-inner" },
                React.createElement(Logo, null),
                React.createElement("nav", { "aria-label": t('menu') },
                    React.createElement("ul", { className: "nav-links" }, ['home', 'catalog', 'budget', 'about', 'contact'].map(name => React.createElement("li", { key: name },
                        React.createElement("a", { "aria-current": page === name ? 'page' : undefined, href: `${name === 'home' ? 'index' : name}.html` }, t(name)))))),
                React.createElement("div", { className: "header-actions" },
                    React.createElement("label", { className: "language-control" },
                        React.createElement("span", { className: "sr-only" }, t('language')),
                        React.createElement("select", { id: "language", value: lang, onChange: event => setLanguage(event.target.value) },
                            React.createElement("option", { value: "kk" }, "\u049A\u0410\u0417"),
                            React.createElement("option", { value: "ru" }, "\u0420\u0423\u0421"),
                            React.createElement("option", { value: "en" }, "ENG"))),
                    React.createElement("button", { className: "icon-button theme-button", title: t('theme'), "aria-label": t('theme'), onClick: () => setTheme(theme === 'light' ? 'dark' : 'light') },
                        React.createElement(Icon, { name: theme === 'light' ? 'moon' : 'sun' })),
                    React.createElement("a", { className: "icon-button counter-link", href: "favorites.html", title: t('favorites'), "aria-label": t('favorites') },
                        React.createElement(Icon, { name: "heart" }),
                        favorites.length > 0 && React.createElement("small", null, favorites.length)),
                    React.createElement("a", { className: "icon-button counter-link", href: "compare.html", title: t('compare'), "aria-label": t('compare') },
                        React.createElement(Icon, { name: "compare" }),
                        compare.length > 0 && React.createElement("small", null, compare.length)),
                    React.createElement("a", { className: "bag-button", href: "cart.html", "aria-label": `${t('cart')}: ${count}` },
                        React.createElement(Icon, { name: "bag" }),
                        React.createElement("span", null, count)))))));
}
