import React from './lib/react.js';
import App from './App.js';
class ErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { error: null }; }
    static getDerivedStateFromError(error) { return { error }; }
    componentDidCatch(error) { console.error('SARVAR TECH:', error); }
    render() {
        if (this.state.error) return (<main className="container section">
            <h1>
                Бетті жүктеу қатесі / Page error
            </h1>
            <p>
                npm run dev → http://localhost:3000 → Ctrl + Shift + R.
            </p>
            <pre>
                {this.state.error.message}
            </pre>
            <button onClick={() => location.reload()}>
                Қайта жүктеу / Reload
            </button>
        </main>);
        return this.props.children;
    }
}
const root = document.getElementById('root');
window.ReactDOM.createRoot(root).render(<ErrorBoundary>
    <App />
</ErrorBoundary>
);
