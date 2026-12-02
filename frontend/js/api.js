// shared helper for talking to the backend as the logged in user
import { auth } from './firebase.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';

export const API_BASE = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
        ? 'http://localhost:3000'
        : 'https://cinema-selector-516314.ue.r.appspot.com';

function getCurrentUser() {
    return new Promise(resolve => {
        const stop = onAuthStateChanged(auth, user => {
            stop();
            resolve(user);
        });
    });
}

// like fetch() but includes the user token
export async function authFetch(path, options = {}) {
    const user = await getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        throw new Error('Not logged in');
    }

    const token = await user.getIdToken();
    return fetch(`${API_BASE}${path}`, {
        ...options,
        headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` }
    });
}