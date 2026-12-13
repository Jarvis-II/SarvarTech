import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from './Icon.js';
export function Logo() {
    return (<a className="brand" href="index.html" aria-label="SARVAR TECH — Home">
        <img src="assets/images/mark.svg" alt="" width="36" height="36" />
        <span>
            SARVAR<span className="brand-thin">
                TECH
            </span>
            <small>
                PERSONAL TECH COLLECTION
            </small>
        </span>
    </a>);
}
export default function Header({ page }) {
    const { t, count, lang, setLanguage, theme, setTheme, favorites, compare } = useStore();
    return (<>
        <a className="skip-link" href="#main">
            {t('skip')}
        </a>
        <div className="announcement">
            <div className="container">
                <span>
                    {t('announcement')}
                </span>
                <span>
                    {t('location')}
                </span>
            </div>
        </div>
        <header className="site-header">
            <div className="container header-inner">
                <Logo />
                <nav aria-label={t('menu')}>
                    <ul className="nav-links">
                        {['home', 'catalog', 'budget', 'about', 'contact'].map(name => <li key={name}>
                            <a
                                aria-current={page === name ? 'page' : undefined} href={`${name === 'home' ? 'index' : name}.html`}>
                                {t(name)}
                            </a>
                        </li>
                        )}
                    </ul>
                </nav>
                <div className="header-actions">
                    <label className="language-control">
                        <span className="sr-only">
                            {t('language')}
                        </span>
                        <select id="language" value={lang}
                            onChange={event => setLanguage(event.target.value)}>
                            <option value="kk">
                                ҚАЗ
                            </option>
                            <option value="ru">
                                РУС
                            </option>
                            <option value="en">
                                ENG
                            </option>
                        </select>
                    </label>
                    <button className="icon-button theme-button" title={t('theme')} aria-label={t('theme')}
                        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                        <Icon name={theme === 'light' ? 'moon' : 'sun'} />
                    </button>
                    <a className="icon-button counter-link" href="favorites.html" title={t('favorites')} aria-label={t('favorites')}>
                        <Icon name="heart" />
                        {favorites.length > 0 && <small>
                            {favorites.length}
                        </small>
                        }
                    </a>
                    <a className="icon-button counter-link" href="compare.html" title={t('compare')} aria-label={t('compare')}>
                        <Icon name="compare" />
                        {compare.length > 0 && <small>
                            {compare.length}
                        </small>
                        }
                    </a>
                    <a className="bag-button" href="cart.html" aria-label={`${t('cart')}: ${count}`}>
                        <Icon name="bag" />
                        <span>
                            {count}
                        </span>
                    </a>
                </div>
            </div>
        </header>
    </>);
}
