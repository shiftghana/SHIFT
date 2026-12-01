import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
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

isSupported().then(supported => {
  if (supported) getAnalytics(app);
}).catch(() => {});

function setupCloudReviews() {
  const originalForm = $('#reviewForm');
  const reviewList = $('#reviewList');
  if (!originalForm || !reviewList) return;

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
      const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const rating = Math.min(5, Math.max(1, Number(review.rating) || 5));
      return `<article class="review-card"><b>${escape(review.product || 'SHIFT')}</b><span>${'★'.repeat(rating)}${'☆'.repeat(5-rating)}</span><p>${escape(review.text || '')}</p></article>`;
    }).join('');
  }, error => {
    console.error('SHIFT shared reviews failed to load:', error);
    status.textContent = 'Shared reviews are unavailable until Firestore is configured.';
  });
}

setupCloudReviews();
