// GakuCode Auth（本番実装）
//
// 流れ:
// 1. GakuBoard の Firebase Auth で Google / Microsoft ログイン（signInWithPopup）
// 2. ID トークンを取得し、起動トークンと一緒に tokenExchangeUrl（Cloudflare Workers）へ POST
// 3. Workers が ID トークン検証＋GakuBoard 側のプロフィール／GakuCode 契約確認を行い、
//    契約が有効な場合だけ GakuCode プロジェクト用カスタムトークンを返す
// 4. カスタムトークンで GakuCode プロジェクトへ signInWithCustomToken
//    以降の Firestore アクセスは、クレーム（tenantId/schoolId/role/gakucodeContract）
//    をセキュリティルールで強制する
//
// 設定（gakuboardFirebase / gakucodeFirebase / tokenExchangeUrl）が揃っていない
// 場合のみデモログインにフォールバックする。デモ体験の正式な入口は demo/ 配下で、
// demo/ では window.GAKUCODE_DEMO = true により設定があってもデモモードになる。
(function () {
  var cfg = window.GAKUCODE_CONFIG || {};
  var demoForced = !!window.GAKUCODE_DEMO;
  var configured = !demoForced &&
    !!(cfg.gakuboardFirebase && cfg.gakuboardFirebase.apiKey) &&
    !!(cfg.gakucodeFirebase && cfg.gakucodeFirebase.apiKey) &&
    !!cfg.tokenExchangeUrl;

  var sdkPromise = null;
  var session = null; // { demo, uid, email, claims }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // Firebase compat SDK を読み込み、2プロジェクトを名前付きアプリで初期化する。
  function initFirebase() {
    if (!configured) return Promise.resolve(null);
    if (sdkPromise) return sdkPromise;
    var base = "https://www.gstatic.com/firebasejs/10.12.2/";
    sdkPromise = loadScript(base + "firebase-app-compat.js")
      .then(function () { return loadScript(base + "firebase-auth-compat.js"); })
      .then(function () { return loadScript(base + "firebase-firestore-compat.js"); })
      .then(function () {
        var boardApp = firebase.apps.filter(function (a) { return a.name === "gakuboard"; })[0] ||
          firebase.initializeApp(cfg.gakuboardFirebase, "gakuboard");
        var codeApp = firebase.apps.filter(function (a) { return a.name === "gakucode"; })[0] ||
          firebase.initializeApp(cfg.gakucodeFirebase, "gakucode");
        return {
          boardAuth: boardApp.auth(),
          codeAuth: codeApp.auth(),
          db: codeApp.firestore()
        };
      });
    return sdkPromise;
  }

  function launchToken() {
    try { return sessionStorage.getItem("gakucode-launch") || ""; }
    catch (e) { return ""; }
  }

  function contractError(message) {
    var err = new Error(message || "GakuCode の契約が確認できませんでした。");
    err.code = "no-contract";
    return err;
  }

  // ID トークンを Workers へ送り、カスタムトークンを受け取る。
  // Workers 側で CORS を GakuCode ドメインのみに制限している。
  function exchangeToken(idToken) {
    return fetch(cfg.tokenExchangeUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: idToken, launchToken: launchToken() })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.status === 403 || data.error === "no-contract") {
          throw contractError(data.message);
        }
        if (!res.ok || !data.ok || !data.customToken) {
          var err = new Error(data.message || "認証サーバーでエラーが発生しました。");
          err.code = data.error || "exchange-failed";
          throw err;
        }
        return data;
      });
    });
  }

  function sessionFromCodeUser(user, claims) {
    session = {
      demo: false,
      uid: user.uid,
      email: user.email || (claims && claims.email) || "",
      displayName: user.displayName || (claims && claims.name) || "",
      claims: claims || {}
    };
    return session;
  }

  // provider: 'google' | 'microsoft'
  function signIn(provider) {
    if (!configured) {
      session = { demo: true, uid: "demo-user", email: "", claims: { role: "student" } };
      return Promise.resolve(session);
    }
    return initFirebase().then(function (fb) {
      var p = provider === "microsoft"
        ? new firebase.auth.OAuthProvider("microsoft.com")
        : new firebase.auth.GoogleAuthProvider();
      return fb.boardAuth.signInWithPopup(p).then(function (cred) {
        return cred.user.getIdToken().then(function (idToken) {
          return exchangeToken(idToken).then(function (data) {
            return fb.codeAuth.signInWithCustomToken(data.customToken).then(function (codeCred) {
              return sessionFromCodeUser(codeCred.user, data.claims);
            });
          });
        });
      });
    });
  }

  // ページ再読み込み時のセッション復元（GakuCode プロジェクト側のログイン状態）。
  function restore() {
    if (!configured) return Promise.resolve(null);
    return initFirebase().then(function (fb) {
      return new Promise(function (resolve) {
        var unsub = fb.codeAuth.onAuthStateChanged(function (user) {
          unsub();
          if (!user) { resolve(null); return; }
          user.getIdTokenResult().then(function (r) {
            if (r.claims.gakucodeContract !== true) { resolve(null); return; }
            resolve(sessionFromCodeUser(user, r.claims));
          }).catch(function () { resolve(null); });
        });
      });
    }).catch(function () { return null; });
  }

  function signOut() {
    session = null;
    if (!configured) return Promise.resolve();
    return initFirebase().then(function (fb) {
      return Promise.all([
        fb.codeAuth.signOut().catch(function () {}),
        fb.boardAuth.signOut().catch(function () {})
      ]);
    });
  }

  window.GakuCodeAuth = {
    signIn: signIn,
    signOut: signOut,
    restore: restore,
    configured: configured,
    demoForced: demoForced,
    getSession: function () { return session; },
    // db.js 用: Firestore インスタンス（未設定時は null）
    getFirestore: function () {
      return initFirebase().then(function (fb) { return fb ? fb.db : null; });
    }
  };
})();
