import { auth, friendlyError, showMessage, setLoading } from './firebase.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import { API_BASE } from './api.js';

$("#navbar").load("navbar.html");

async function syncUser(user) {
  try {
    const token = await user.getIdToken(true);
    const res = await fetch(`${API_BASE}/api/users/sync`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('sync response:', res.status, await res.text());
  } catch (err) {
    console.error('User sync failed:', err);
  }
}

const form = document.getElementById('register-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirm');
const registerBtn = document.getElementById('register-btn');
const message = document.getElementById('register-message');

let creatingAccount = false;

onAuthStateChanged(auth, async (user) => {
  if (user && !creatingAccount){
    await syncUser(user);
    window.location.href = '/index.html';
  } 
});

// Email + password login
form.addEventListener('submit', async (event) => {
  event.preventDefault(); // stop the page from reloading
  
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  creatingAccount = true;
  setLoading(registerBtn, true, 'Creating account...');

  try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name });
      await syncUser(user);
      window.location.href = '/index.html';
  } catch (error) {
      creatingAccount = false;
      showMessage(message, friendlyError(error));
      setLoading(registerBtn, false);
  }
});

