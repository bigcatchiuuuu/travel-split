// 雲端同步：匿名登入 + Firestore（含離線快取）
import {initializeApp} from './vendor/firebase-app.js';
import {initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously, connectAuthEmulator} from './vendor/firebase-auth.js';
import {initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, onSnapshot, writeBatch} from './vendor/firebase-firestore.js';

export async function connect(config, onWaiting) {
  const app = initializeApp(config);
  const auth = initializeAuth(app, {persistence: [indexedDBLocalPersistence, browserLocalPersistence]});
  const db = initializeFirestore(app, {localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})});
  if (window.FIREBASE_EMULATOR) { // 只供本機測試
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true});
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  await auth.authStateReady();
  while (!auth.currentUser) {
    try { await signInAnonymously(auth); }
    catch (e) {
      if (e.code !== 'auth/network-request-failed') throw e;
      onWaiting(); // 第一次使用需要網路；連上後自動繼續
      await new Promise(r => { addEventListener('online', r, {once: true}); setTimeout(r, 5000); });
    }
  }
  const ref = (trip, exp) => exp ? doc(db, 'trips', trip, 'expenses', exp) : doc(db, 'trips', trip);
  return {
    uid: auth.currentUser.uid,
    // ops: [旅程 id, 花費 id 或 null, 資料或 null（刪除）]。離線時先寫入本機，連線後才完成
    async put(ops) {
      for (let i = 0; i < ops.length; i += 400) {
        const b = writeBatch(db);
        for (const [t, e, data] of ops.slice(i, i + 400)) data ? b.set(ref(t, e), data) : b.delete(ref(t, e));
        await b.commit();
      }
    },
    watch(trip, onTrip, onExpenses, onError) {
      const a = onSnapshot(ref(trip), {includeMetadataChanges: true}, s => onTrip(s.exists() ? s.data() : null, s.metadata.fromCache || s.metadata.hasPendingWrites), onError);
      const b = onSnapshot(collection(db, 'trips', trip, 'expenses'), s => onExpenses(s.docs.map(d => ({...d.data(), id: d.id}))), onError);
      return () => { a(); b(); };
    }
  };
}
