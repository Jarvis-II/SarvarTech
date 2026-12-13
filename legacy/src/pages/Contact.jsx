import React from '../lib/react.js';
import { useStore } from '../lib/store.js';
import { STORE } from '../lib/config.js';
import ContactForm from '../components/ContactForm.js';
import { PageTitle, DeliveryAside } from '../components/Shared.js';
import Icon from '../components/Icon.js';
export default function Contact() {
    const { t } = useStore();
    return (<>
        <PageTitle title={t('contact')} subtitle={t('contactSub')} />
        <div className="container contact-layout">
            <section className="contact-info">
                <span className="icon-tile">
                    <Icon name="mail" size={28} />
                </span>
                <h2>
                    {t('support')}
                </h2>
                <p>
                    {t('supportText')}
                </p>
                <address>
                    <a href={`mailto:${STORE.email}`}>
                        {STORE.email}
                    </a>
                    <span>
                        {t('location')}
                    </span>
                </address>
                <a className="text-link" href="orders.html">
                    {t('orderLink')}<Icon name="arrow" />
                </a>
            </section>
            <DeliveryAside />
            <ContactForm />
        </div>
    </>);
}
