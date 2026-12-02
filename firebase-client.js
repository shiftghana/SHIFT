// Firebase compat SDK must be loaded before this file.
(() => {
  'use strict';

  const config = window.SHIFT_FIREBASE_CONFIG || {};
  const configured = Boolean(
    config.apiKey && !String(config.apiKey).startsWith('YOUR_') &&
    config.authDomain && !String(config.authDomain).startsWith('YOUR_') &&
    config.projectId && !String(config.projectId).startsWith('YOUR_') &&
    config.appId && !String(config.appId).startsWith('YOUR_')
  );

  let auth = null;
  let db = null;
  let settings = {};
  const listeners = new Set();
  const publish = () => listeners.forEach(listener => listener(settings));

  const ready = (async () => {
    if (!configured) throw new Error('Firebase is not configured yet. Add the web app values to firebase-config.js.');
    if (!window.firebase) throw new Error('Firebase SDK did not load. Check your internet connection.');
    if (!firebase.apps.length) firebase.initializeApp(config);
    auth = firebase.auth();
    db = firebase.firestore();

    const snapshot = await db.doc('site/settings').get();
    if (snapshot.exists) settings = snapshot.data() || {};
    publish();
  })();

  window.ShiftFirebase = {
    ready,
    get settings() { return settings; },
    onSettings(listener) { listeners.add(listener); return () => listeners.delete(listener); },

    async signIn(email, password) {
      await ready;
      return auth.signInWithEmailAndPassword(email.trim(), password);
    },

    async signOut() {
      if (auth) await auth.signOut();
    },

    async currentAdmin() {
      await ready;
      const user = auth.currentUser;
      if (!user) return false;
      const token = await user.getIdTokenResult(true);
      return token.claims.admin === true;
    },

    async saveSettings(patch) {
      await ready;
      if (!await this.currentAdmin()) throw new Error('This account is not authorized as a site administrator.');
      const ref = db.doc('site/settings');
      await db.runTransaction(async transaction => {
        const snapshot = await transaction.get(ref);
        const latest = snapshot.exists ? snapshot.data() || {} : {};
        transaction.set(ref, { ...latest, ...patch }, { merge: true });
      });
      settings = { ...settings, ...patch };
      publish();
      return settings;
    }
  };

  ready.catch(error => console.warn('Firebase unavailable; the storefront is still running:', error.message));
})();
