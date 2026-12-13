// Source: src/main.jsx
import React from './lib/react.js';
import App from './App.js';
class ErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { error: null }; }
    static getDerivedStateFromError(error) { return { error }; }
    componentDidCatch(error) { console.error('SARVAR TECH:', error); }
    render() {
        if (this.state.error)
            return (React.createElement("main", { className: "container section" },
                React.createElement("h1", null, "\u0411\u0435\u0442\u0442\u0456 \u0436\u04AF\u043A\u0442\u0435\u0443 \u049B\u0430\u0442\u0435\u0441\u0456 / Page error"),
                React.createElement("p", null, "npm run dev \u2192 http://localhost:3000 \u2192 Ctrl + Shift + R."),
                React.createElement("pre", null, this.state.error.message),
                React.createElement("button", { onClick: () => location.reload() }, "\u049A\u0430\u0439\u0442\u0430 \u0436\u04AF\u043A\u0442\u0435\u0443 / Reload")));
        return this.props.children;
    }
}
const root = document.getElementById('root');
window.ReactDOM.createRoot(root).render(React.createElement(ErrorBoundary, null,
    React.createElement(App, null)));
