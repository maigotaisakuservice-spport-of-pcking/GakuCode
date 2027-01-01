(function () {
  var cfg = window.GAKUCODE_CONFIG || {};
  var demoForced = !!window.GAKUCODE_DEMO;
  var configured = !demoForced &&
    !!(cfg.gakuboardFirebase && cfg.gakuboardFirebase.apiKey) &&
    !!(cfg.gakucodeFirebase && cfg.gakucodeFirebase.apiKey) &&
    !!cfg.tokenExchangeUrl;

  var sdkPromise = null;
  var session = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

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

  function exchangeToken(idToken) {
    var body = { launchToken: launchToken() };
    if (idToken) body.idToken = idToken;
    return fetch(cfg.tokenExchangeUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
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

  function exchangeAndSignIn(fb, idToken) {
    return exchangeToken(idToken).then(function (data) {
      return fb.codeAuth.signInWithCustomToken(data.customToken).then(function (codeCred) {
        try { sessionStorage.removeItem("gakucode-launch"); } catch (e) {}
    try {
      ["gakucode-progress-v1", "gakucode-works-v1", "gakucode-typing-v1",
       "gakucode-quiz-v1", "gakucode-assignments-v1", "gakucode-submissions-v1"]
        .forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
        return sessionFromCodeUser(codeCred.user, data.claims);
      });
    });
  }

  function signIn(provider, email, password) {
    if (!configured) {
      session = { demo: true, uid: "demo-user", email: "", claims: { role: "student" } };
      return Promise.resolve(session);
    }
    return initFirebase().then(function (fb) {
      if (provider === "email") {
        return fb.boardAuth.signInWithEmailAndPassword(email, password).then(function (cred) {
          return cred.user.getIdToken().then(function (idToken) {
            return exchangeAndSignIn(fb, idToken);
          });
        });
      }
      var p = provider === "microsoft"
        ? new firebase.auth.OAuthProvider("microsoft.com")
        : new firebase.auth.GoogleAuthProvider();
      return fb.boardAuth.signInWithPopup(p).then(function (cred) {
        return cred.user.getIdToken().then(function (idToken) {
          return exchangeAndSignIn(fb, idToken);
        });
      });
    });
  }

  function restore() {
    if (!configured) return Promise.resolve(null);
    return initFirebase().then(function (fb) {
      if (launchToken()) {
        return exchangeAndSignIn(fb, "").catch(function (e) {
          if (e && (e.code === "no-contract" || e.code === "invalid-launch")) {
            session = null;
            return fb.codeAuth.signOut().catch(function () {}).then(function () { return null; });
          }
          return null;
        });
      }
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
    try { sessionStorage.removeItem("gakucode-launch"); } catch (e) {}
    try {
      ["gakucode-progress-v1", "gakucode-works-v1", "gakucode-typing-v1",
       "gakucode-quiz-v1", "gakucode-assignments-v1", "gakucode-submissions-v1"]
        .forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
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

    getFirestore: function () {
      return initFirebase().then(function (fb) { return fb ? fb.db : null; });
    }
  };
})();
