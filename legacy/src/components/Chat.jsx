import React, { useEffect, useRef, useState } from '../lib/react.js';
import { useStore } from '../lib/store.js';
import Icon from './Icon.js';
export default function Chat() {
    const { t, products, count, subtotal, money } = useStore();
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([{ key: 'chatHello' }]);
    const end = useRef(null);
    useEffect(() => { if (open) end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, open]);
    useEffect(() => {
        const onKey = event => { if (event.key === 'Escape') setOpen(false); };
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    }, []);
    function answer(question) {
        const q = question.toLowerCase();
        if (/жеткіз|достав|deliver/.test(q)) return { key: 'deliveryText' };
        if (/себет|корзин|cart/.test(q)) return { key: 'chatCart', values: { n: count, sum: money(subtotal) } };
        if (/тапсырыс|заказ|order|email|пошт|почт/.test(q)) return { key: 'chatOrder' };
        const category = /ноут|laptop|airbook/.test(q) ? 'laptops' : /телефон|смартфон|phone/.test(q) ? 'phones' : /құлақ|науш|audio|headphone/.test(q) ? 'audio' : /планшет|tablet/.test(q) ? 'tablets' : '';
        if (category) return { key: 'chatProducts', values: { names: products.filter(p => p.category === category).map(p => `${p.name} (${money(p.price)})`).join(', ') } };
        return { key: 'chatUnknown' };
    }
    function ask(question) {
        if (!question.trim()) return;
        setMessages(previous => [...previous.slice(-18), { user: question }, answer(question)]);
        setInput('');
    }
    return (<div className="chat-widget">
        {open && <section className="chat-panel" aria-label={t('chatTitle')}>
            <div className="chat-header">
                <span className="chat-avatar">
                    S
                </span>
                <div>
                    <strong>
                        {t('chatTitle')}
                    </strong>
                    <small>
                        {t('chatNote')}
                    </small>
                </div>
                <button className="icon-button" aria-label={t('close')} onClick={() => setOpen(false)}>
                    <Icon name="close" />
                </button>
            </div>
            <div className="chat-messages" role="log" aria-live="polite">
                {messages.map((m, i) => <p className={m.user ? 'user-message' : 'bot-message'} key={i}>
                    {m.user || t(m.key, m.values)}
                </p>
                )}<span ref={end} />
            </div>
            <div className="chat-prompts">
                {['delivery', 'cart', 'orders'].map(key => <button key={key} onClick={() => ask(t(key))}>
                    {t(key)}
                </button>
                )}
            </div>
            <form className="chat-form" onSubmit={event => { event.preventDefault(); ask(input); }}>
                <label className="sr-only" htmlFor="chat-input">
                    {t('chatPlaceholder')}
                </label>
                <input id="chat-input" value={input} onChange={event => setInput(event.target.value)} placeholder={t('chatPlaceholder')} maxLength="300" required />
                <button className="icon-button" type="submit" aria-label={t('chatSend')}>
                    <Icon name="arrow" />
                </button>
            </form>
        </section>
        }
        <button className="chat-toggle" aria-label={t('chatTitle')} aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name={open ? 'close' : 'chat'} />
            <span>
                {t('chat')}
            </span>
            <i />
        </button>
    </div>);
}
