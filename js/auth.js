// GakuCode Auth: GakuBoard の Firebase Auth を流用する。
// Google: GoogleAuthProvider / Microsoft: OAuthProvider('microsoft.com')
// どちらも signInWithPopup（GakuBoard js/auth.js と同じ方式）。
(function () {
  var cfg = (window.GAKUCODE_CONFIG || {}).firebase;
  var authReady = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function initAuth() {
    if (!cfg || !cfg.apiKey) return Promise.resolve(null);
    if (authReady) return authReady;
    var base = "https://www.gstatic.com/firebasejs/10.12.2/";
    authReady = loadScript(base + "firebase-app-compat.js")
      .then(function () { return loadScript(base + "firebase-auth-compat.js"); })
      .then(function () {
        if (!firebase.apps.length) firebase.initializeApp(cfg);
        return firebase.auth();
      });
    return authReady;
  }

  // provider: 'google' | 'microsoft'
  // 設定未投入時は { demo:true } を返し、画面側はデモログインとして扱う。
  function signIn(provider) {
    return initAuth().then(function (auth) {
      if (!auth) return { demo: true, provider: provider };
      var p = provider === "microsoft"
        ? new firebase.auth.OAuthProvider("microsoft.com")
        : new firebase.auth.GoogleAuthProvider();
      return auth.signInWithPopup(p).then(function (cred) {
        return cred.user.getIdToken().then(function (idToken) {
          // idToken は GakuCode DB 側サーバーで検証してから使う（README 参照）。
          return { demo: false, uid: cred.user.uid, email: cred.user.email, idToken: idToken };
        });
      });
    });
  }

  function signOut() {
    return initAuth().then(function (auth) {
      return auth ? auth.signOut() : null;
    });
  }

  window.GakuCodeAuth = { signIn: signIn, signOut: signOut, configured: !!(cfg && cfg.apiKey) };
})();
