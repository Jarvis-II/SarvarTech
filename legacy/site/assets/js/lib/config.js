// Source: src/lib/config.js
export const STORE = Object.freeze({
    name: 'SARVAR TECH',
    email: 'kalzanovsarvar@gmail.com',
    phone: '', // Нақты нөмір берілмеген; ойдан қосылмайды.
    shipping: 2500,
    freeShipping: 150000,
    ajax: 'https://formsubmit.co/ajax/kalzanovsarvar@gmail.com',
    direct: 'https://formsubmit.co/kalzanovsarvar@gmail.com',
    timeout: 15000,
});
export const STORAGE = 'sarvar-studio-v1';
export function readStorage(key, fallback) {
    try {
        const value = localStorage.getItem(`${STORAGE}:${key}`);
        return value ? JSON.parse(value) : fallback;
    }
    catch {
        return fallback;
    }
}
export function writeStorage(key, value) {
    try {
        localStorage.setItem(`${STORAGE}:${key}`, JSON.stringify(value));
        return true;
    }
    catch {
        return false;
    }
}
export function localDate() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
