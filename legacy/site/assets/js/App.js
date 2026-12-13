// Source: src/App.jsx
import React, { useEffect } from './lib/react.js';
import { StoreProvider, useStore } from './lib/store.js';
import Header from './components/Header.js';
import Footer from './components/Footer.js';
import Chat from './components/Chat.js';
import Home from './pages/Home.js';
import Catalog from './pages/Catalog.js';
import Product from './pages/Product.js';
import Cart from './pages/Cart.js';
import Checkout from './pages/Checkout.js';
import Favorites from './pages/Favorites.js';
import Compare from './pages/Compare.js';
import Orders from './pages/Orders.js';
import About from './pages/About.js';
import Contact from './pages/Contact.js';
import Lab from './pages/Lab.js';
import Budget from './pages/Budget.js';
import Manager from './pages/Manager.js';
function Storefront() {
    const { toast } = useStore();
    const page = document.body.dataset.page || 'home';
    const pages = {
        home: Home, catalog: Catalog, product: Product, cart: Cart, checkout: Checkout,
        favorites: Favorites, compare: Compare, orders: Orders, about: About, contact: Contact, lab: Lab, budget: Budget, manager: Manager
    };
    const Page = pages[page] || Home;
    useEffect(() => {
        const media = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
        const glow = document.getElementById('cursor-glow');
        let frame = 0;
        function move(event) {
            if (!media.matches || !glow)
                return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                glow.style.transform = `translate(${event.clientX - 180}px, ${event.clientY - 180}px)`;
                glow.style.opacity = '1';
            });
        }
        function leave() { if (glow)
            glow.style.opacity = '0'; }
        addEventListener('pointermove', move, { passive: true });
        document.addEventListener('pointerleave', leave);
        return () => { removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); };
    }, []);
    return (React.createElement(React.Fragment, null,
        React.createElement("div", { id: "cursor-glow", "aria-hidden": "true" }),
        React.createElement(Header, { page: page }),
        React.createElement("main", { id: "main" },
            React.createElement(Page, null)),
        React.createElement(Footer, null),
        React.createElement(Chat, null),
        React.createElement("div", { className: `toast${toast ? ' visible' : ''}`, role: "status", "aria-live": "polite" }, toast)));
}
export default function App() {
    return (React.createElement(StoreProvider, null,
        React.createElement(Storefront, null)));
}
