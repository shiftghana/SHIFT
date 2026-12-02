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
  let unavailableReason = 'Firebase is not configured. Add your Firebase web app values to firebase-config.js.';
  const listeners = new Set();
  const publish = () => listeners.forEach(listener => listener(settings));

  // Always resolve the public UI bootstrap. Firebase misconfiguration should not
  // prevent the storefront, bag, admin panel shell, or fit gallery from rendering.
  const ready = (async () => {
    if (!configured) {
      console.warn(unavailableReason);
      publish();
      return settings;
    }
    if (!window.firebase) {
      unavailableReason = 'Firebase SDK did not load. Check the connection to www.gstatic.com.';
      console.warn(unavailableReason);
      publish();
      return settings;
    }
    try {
      if (!firebase.apps.length) firebase.initializeApp(config);
      auth = firebase.auth();
      db = firebase.firestore();
      const snapshot = await db.doc('site/settings').get();
      if (snapshot.exists) settings = snapshot.data() || {};
    } catch (error) {
      unavailableReason = error?.message || 'Could not connect to Firebase.';
      console.error('Firebase settings read failed; public storefront remains available.', error);
      // Permit local storefront UI to finish loading. Protected operations below
      // still fail closed when Firebase is not ready.
    }
    publish();
    return settings;
  })();

  window.ShiftFirebase = {
    ready,
    get settings() { return settings; },
    get configured() { return Boolean(auth && db); },
    get unavailableReason() { return unavailableReason; },
    onSettings(listener) { listeners.add(listener); return () => listeners.delete(listener); },

    async signIn(email, password) {
      await ready;
      if (!auth) throw new Error(unavailableReason);
      return auth.signInWithEmailAndPassword(email.trim(), password);
    },

    async signOut() {
      if (auth) await auth.signOut();
    },

    async currentAdmin() {
      await ready;
      if (!auth) return false;
      const user = auth.currentUser;
      if (!user) return false;
      const token = await user.getIdTokenResult(true);
      return token.claims.admin === true;
    },

    async saveSettings(patch) {
      await ready;
      if (!db || !auth) throw new Error(unavailableReason);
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
})();
