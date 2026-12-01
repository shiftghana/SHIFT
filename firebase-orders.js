import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { addDoc, collection, getFirestore, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyCKZqlqPHQUPRFfz2o0E0ZXNV9ShVa1qZM',
  authDomain: 'shiftgh-f0bdf.firebaseapp.com',
  projectId: 'shiftgh-f0bdf',
  storageBucket: 'shiftgh-f0bdf.firebasestorage.app',
  messagingSenderId: '857650953379',
  appId: '1:857650953379:web:b138e3c018365744fe5316',
  measurementId: 'G-SX5E3LWD5S'
});

const auth = getAuth(app);
const db = getFirestore(app);
const $ = (selector, root = document) => root.querySelector(selector);

const notify = message => {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.shiftFirebaseOrderToast);
  window.shiftFirebaseOrderToast = setTimeout(() => toast.classList.remove('show'), 3200);
};

function start() {
  const form = $('#deliveryForm');
  const originalButton = $('#orderEnquiry');
  const cartItems = $('#cartItems');
  if (!form || !originalButton || !cartItems || originalButton.dataset.firebaseOrderReady) return;

  const button = originalButton.cloneNode(true);
  originalButton.replaceWith(button);
  button.dataset.firebaseOrderReady = 'true';
  button.type = 'button';
  button.textContent = 'SEND ORDER';

  button.addEventListener('click', async event => {
    event.preventDefault();
    event.stopImmediatePropagation();

    let cart;
    try { cart = JSON.parse(localStorage.getItem('shift-gh-cart-v2') || '[]'); }
    catch { cart = []; }

    if (!Array.isArray(cart) || cart.length === 0) {
      notify('Your bag is empty. Add a piece first.');
      return;
    }

    if (!form.reportValidity()) {
      form.querySelector(':invalid')?.focus();
      return;
    }

    const data = new FormData(form);
    const cartLines = [...cartItems.querySelectorAll('.cart-line')];

    const items = cart.map((item, index) => {
      const line = cartLines[index];
      const name = line?.querySelector('.line-copy b')?.textContent.trim()
        || line?.querySelector('b')?.textContent.trim()
        || item.name
        || item.productName
        || `SHIFT item ${index + 1}`;

      const meta = line?.querySelector('.line-meta')?.textContent || '';
      const color = item.color
        || meta.replace(/.*COLOR:/i, '').replace(/SIZE:.*/i, '').trim()
        || 'Not specified';

      return {
        name: String(name).slice(0, 120),
        color: String(color).slice(0, 50),
        size: String(item.size || 'Not specified').slice(0, 20),
        quantity: Math.min(99, Math.max(1, Number(item.qty) || 1))
      };
    });

    const payload = {
      customerName: String(data.get('name') || '').trim().slice(0, 80),
      customerPhone: String(data.get('phone') || '').trim().slice(0, 24),
      deliveryAddress: String(data.get('address') || '').trim().slice(0, 300),
      deliveryNotes: String(data.get('notes') || '').trim().slice(0, 250),
      items,
      orderTotal: $('#cartTotal')?.textContent.trim().slice(0, 40) || 'See item prices',
      status: 'new',
      createdAt: serverTimestamp()
    };

    button.disabled = true;
    button.textContent = 'SENDING…';

    try {
      if (!auth.currentUser) await signInAnonymously(auth);
      await addDoc(collection(db, 'orders'), payload);
      notify('Order sent successfully. SHIFT will contact you to confirm.');
      form.reset();
    } catch (error) {
      console.error('SHIFT order save failed:', error);
      notify('The order could not be sent. Please try again.');
    } finally {
      button.disabled = false;
      button.textContent = 'SEND ORDER';
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
