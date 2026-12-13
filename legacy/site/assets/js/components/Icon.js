// Source: src/components/Icon.jsx
import React from '../lib/react.js';
const icons = {
    arrow: 'M4 12h16M13 5l7 7-7 7',
    bag: 'M5 7h14l1 14H4L5 7ZM8 8V6a4 4 0 0 1 8 0v2',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    compare: 'M7 3v18M17 3v18M3 8h8M13 16h8M4 8l-2 5h10l-2-5M14 16l-2-5h10l-2 5',
    search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    close: 'M6 6l12 12M18 6 6 18',
    moon: 'M20 15a8 8 0 0 1-11-11A9 9 0 1 0 20 15Z',
    sun: 'M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    check: 'M4 12l5 5L20 6',
    truck: 'M1 5h14v12H1ZM15 9h4l3 4v4h-7M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    mail: 'M3 5h18v14H3ZM3 6l9 7 9-7',
    chat: 'M21 12a9 9 0 0 1-9 9H3l2-5a9 9 0 1 1 16-4ZM7 10h10M7 14h6',
    grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    code: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
    phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM10 18h4',
    history: 'M3 12a9 9 0 1 0 3-7M3 3v6h6M12 7v5l3 3',
    menu: 'M4 6h16M4 12h16M4 18h16',
    down: 'M6 9l6 6 6-6',
    download: 'M12 3v12M6 10l6 6 6-6M3 16v5h18v-5',
};
export default function Icon({ name, size = 20, className = '' }) {
    return (React.createElement("svg", { className: className, width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
        React.createElement("path", { d: icons[name] || icons.grid })));
}
