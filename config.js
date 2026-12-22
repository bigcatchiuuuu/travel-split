// Firebase 專案設定。這些值本來就是公開的，真正的保護在 firestore.rules。
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAvucu9kwdujZAjGr0Zn1OAOuJBmLbLhIo",
  authDomain: "travel-split-2141e.firebaseapp.com",
  projectId: "travel-split-2141e",
  storageBucket: "travel-split-2141e.firebasestorage.app",
  messagingSenderId: "796111551595",
  appId: "1:796111551595:web:9ab3e8526d3108a88d852e"
};

// 拍收據（Firebase AI Logic）。siteKey 是 App Check 的 reCAPTCHA Enterprise 網站金鑰，也是公開的。
// siteKey 留 null 時，「拍收據」按鈕不會出現。
window.RECEIPT_AI = {
  model: "gemini-3.5-flash-lite",
  siteKey: null
};
