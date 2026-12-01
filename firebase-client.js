import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  addDoc,
  collection,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCKZqlqPHQUPRFfz2o0E0ZXNV9ShVa1qZM',
  authDomain: 'shiftgh-f0bdf.firebaseapp.com',
  projectId: 'shiftgh-f0bdf',
  storageBucket: 'shiftgh-f0bdf.firebasestorage.app',
  messagingSenderId: '857650953379',
  appId: '1:857650953379:web:b138e3c018365744fe5316',
  measurementId: 'G-SX5E3LWD5S'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
const $ = (selector, root = document) => root.querySelector(selector);
const notify = message => {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
};

isSupported().then(supported => {
  if (supported) getAnalytics(app);
}).catch(() => {});

function setupCloudReviews() {
  const originalForm = $('#reviewForm');
  const reviewList = $('#reviewList');
  if (!originalForm || !reviewList) return;

  // Remove the previous localStorage-only submit handler before enabling cloud reviews.
  const form = originalForm.cloneNode(true);
  originalForm.replaceWith(form);

  const signInButton = document.createElement('button');
  signInButton.type = 'button';
  signInButton.className = 'button button-outline review-google-signin';
  signInButton.textContent = 'SIGN IN WITH GOOGLE TO REVIEW';
  form.before(signInButton);

  const status = document.createElement('p');
  status.className = 'muted review-cloud-status';
  status.setAttribute('role', 'status');
  form.before(status);

  onAuthStateChanged(auth, user => {
    signInButton.textContent = user
      ? `SIGNED IN: ${user.displayName || user.email || 'Google account'} — SIGN OUT`
      : 'SIGN IN WITH GOOGLE TO REVIEW';
    form.querySelector('[type="submit"]').disabled = !user;
    status.textContent = user
      ? 'Reviews are shared with visitors on this website.'
      : 'Sign in with Google to submit a shared review.';
  });

  signInButton.addEventListener('click', async () => {
    try {
      if (auth.currentUser) await signOut(auth);
      else await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('SHIFT review sign-in failed:', error);
      status.textContent = `Google sign-in failed: ${error.message}`;
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      status.textContent = 'Sign in with Google before submitting a review.';
      return;
    }

    const productSelect = $('#reviewProduct', form);
    const rating = Number($('#reviewRating', form)?.value || 5);
    const text = $('#reviewText', form)?.value.trim() || '';
    const product = productSelect?.selectedOptions?.[0]?.textContent.trim() || '';
    if (!product || !text || text.length > 180 || rating < 1 || rating > 5) {
      status.textContent = 'Choose a product and enter a review of 1–180 characters.';
      return;
    }

    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    status.textContent = 'Saving your review…';
    try {
      await addDoc(collection(db, 'reviews'), {
        uid: user.uid,
        product,
        rating,
        text,
        createdAt: serverTimestamp()
      });
      form.reset();
      status.textContent = 'Thank you — your review is now shared on the website.';
    } catch (error) {
      console.error('SHIFT review save failed:', error);
      status.textContent = 'Could not save your review. Check Firebase Firestore setup and try again.';
    } finally {
      submit.disabled = !auth.currentUser;
    }
  });

  const reviewsQuery = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(20));
  onSnapshot(reviewsQuery, snapshot => {
    if (snapshot.empty) {
      reviewList.innerHTML = '<p class="muted">No reviews yet. Sign in and be the first to share a note.</p>';
      return;
    }
    reviewList.innerHTML = snapshot.docs.map(documentSnapshot => {
      const review = documentSnapshot.data();
      const safeProduct = String(review.product || 'SHIFT').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const safeText = String(review.text || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const rating = Math.min(5, Math.max(1, Number(review.rating) || 5));
      return `<article class="review-card"><b>${safeProduct}</b><span>${'★'.repeat(rating)}${'☆'.repeat(5-rating)}</span><p>${safeText}</p></article>`;
    }).join('');
  }, error => {
    console.error('SHIFT shared reviews failed to load:', error);
    status.textContent = 'Shared reviews are unavailable until Firestore is configured.';
  });
}

function setupBackgroundOrderSending() {
  const button = $('#orderEnquiry');
  const cartItems = $('#cartItems');
  const form = $('#deliveryForm');
  if (!button || !cartItems || !form || button.dataset.cloudOrderReady) return;

  // Replacing the button removes old listeners that opened a WhatsApp page.
  const orderButton = button.cloneNode(true);
  button.replaceWith(orderButton);
  orderButton.dataset.cloudOrderReady = 'true';
  orderButton.type = 'button';
  orderButton.textContent = 'SEND ORDER';

  orderButton.addEventListener('click', async () => {
    let cart;
    try { cart = JSON.parse(localStorage.getItem('shift-gh-cart-v2') || '[]'); }
    catch { cart = []; }
    if (!Array.isArray(cart) || !cart.length) {
      notify('Your bag is empty. Add a piece first.');
      return;
    }
    if (!form.reportValidity()) {
      form.querySelector(':invalid')?.focus();
      return;
    }

    const data = new FormData(form);
    const lines = [...cartItems.querySelectorAll('.cart-line')];
    const items = cart.map((item, index) => {
      const line = lines[index];
      const name = line?.querySelector('b')?.textContent.trim() || item.name || item.productName || `SHIFT item ${index + 1}`;
      return {
        name,
        color: String(item.color || 'Not specified'),
        size: String(item.size || 'Not specified'),
        quantity: Math.max(1, Number(item.qty) || 1)
      };
    });
    const payload = {
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      address: String(data.get('address') || '').trim(),
      notes: String(data.get('notes') || '').trim(),
      total: $('#cartTotal')?.textContent.trim() || 'See item prices',
      items
    };

    orderButton.disabled = true;
    orderButton.textContent = 'SENDING…';
    try {
      if (!auth.currentUser) await signInAnonymously(auth);
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('https://us-central1-shiftgh-f0bdf.cloudfunctions.net/submitOrder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `Order send failed (${response.status}).`);
      notify('Order sent to SHIFT. We will contact you to confirm.');
      form.reset();
    } catch (error) {
      console.error('SHIFT order send failed:', error);
      notify('Order was not sent. Please try again or contact SHIFT directly.');
    } finally {
      orderButton.disabled = false;
      orderButton.textContent = 'SEND ORDER';
    }
  });
}

setupCloudReviews();
setupBackgroundOrderSending();
