// Source: src/lib/api.js
// One origin: Express serves the site; Vite uses its /api proxy.
export async function api(path, options = {}) {
    const response = await fetch('/api' + path, { ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
    if (response.status === 204)
        return null;
    const data = await response.json();
    if (!response.ok)
        throw new Error(data.error || `HTTP ${response.status}`);
    return data;
}
export const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });
export async function allProducts(signal) {
    let result = [];
    for (let offset = 0;; offset += 100) {
        const rows = await api(`/products?limit=100&offset=${offset}`, { signal });
        if (!Array.isArray(rows))
            throw new Error('Invalid product data');
        result.push(...rows);
        if (rows.length < 100)
            return result;
    }
}
