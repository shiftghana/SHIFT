// Firebase web app configuration. Set these values in Firebase Console > Project settings > Your apps.
// Firebase web config is not secret: Security Rules and custom admin claims provide authorization.
window.SHIFT_FIREBASE_CONFIG = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_FIREBASE_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_FIREBASE_PROJECT_ID',
  appId: 'YOUR_FIREBASE_APP_ID'
};

// Keep the storefront script compatible with the current fit-browser markup.
// script.js updates these legacy fit detail targets during startup; without them
// initialization throws before bag, product, and navigation tap handlers are added.
(() => {
  const fitCopy = document.querySelector('.fit-copy');
  const fitPhoto = document.querySelector('.fit-photo');
  if (!fitCopy || !fitPhoto) return;

  if (!document.getElementById('fitName')) {
    const name = document.createElement('h3');
    name.id = 'fitName';
    fitCopy.appendChild(name);
  }
  if (!document.getElementById('fitDesc')) {
    const detail = document.createElement('p');
    detail.id = 'fitDesc';
    fitCopy.appendChild(detail);
  }
  if (!document.getElementById('fitNum')) {
    const number = document.createElement('b');
    number.id = 'fitNum';
    const caption = fitPhoto.querySelector('span');
    if (caption) caption.prepend(number);
    else fitPhoto.appendChild(number);
  }
})();
