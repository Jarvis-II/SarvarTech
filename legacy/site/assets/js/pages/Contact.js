// Source: src/pages/Contact.jsx
import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE } from '../lib/config.js';
import ContactForm from '../components/ContactForm.js';
import { PageTitle, DeliveryAside } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Contact() {
    const { t } = useStore();
    return (React.createElement(React.Fragment, null,
        React.createElement(PageTitle, { title: t('contact'), subtitle: t('contactSub') }),
        React.createElement("div", { className: "container contact-layout" },
            React.createElement("section", { className: "contact-info" },
                React.createElement("span", { className: "icon-tile" },
                    React.createElement(Icon, { name: "mail", size: 28 })),
                React.createElement("h2", null, t('support')),
                React.createElement("p", null, t('supportText')),
                React.createElement("address", null,
                    React.createElement("a", { href: `mailto:${STORE.email}` }, STORE.email),
                    React.createElement("span", null, t('location'))),
                React.createElement("a", { className: "text-link", href: "orders.html" },
                    t('orderLink'),
                    React.createElement(Icon, { name: "arrow" }))),
            React.createElement(DeliveryAside, null),
            React.createElement(ContactForm, null))));
}
