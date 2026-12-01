import { auth } from './firebase.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';

function getIdToken() {
  return new Promise(resolve => {
    const unsub = onAuthStateChanged(auth, async user => {
      unsub();
      resolve(user ? await user.getIdToken() : null);
    });
  });
}

export async function authFetch(url, options = {}) {
  const token = await getIdToken();
  if (!token) {
    window.location.href = '/frontend/login.html'; // adjust to your real login path
    throw new Error('Not logged in');
  }
  return fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
}