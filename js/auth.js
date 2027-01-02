(function () {
  var cfg = window.GAKUCODE_CONFIG || {};
  var demoForced = !!window.GAKUCODE_DEMO;
  var configured = !demoForced &&
    !!(cfg.gakuboardFirebase && cfg.gakuboardFirebase.apiKey) &&
    !!(cfg.gakucodeFirebase && cfg.gakucodeFirebase.apiKey) &&
    !!cfg.tokenExchangeUrl;
  var sdkPromise = null;
  var session = null;
  var restoreError = null;
  var refreshTimer = null;
  var STAGE_TIMEOUT = 10000;
  var PROD_KEYS = ["gakucode-progress-v1", "gakucode-works-v1", "gakucode-typing-v1",
    "gakucode-quiz-v1", "gakucode-assignments-v1", "gakucode-submissions-v1"];

  function timeoutError(stage) {
    var e = new Error(stage + "がタイムアウトしました。通信を確認して再試行してください。");
    e.code = "timeout"; e.stage = stage; return e;
  }
  function withTimeout(promise, stage) {
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () { reject(timeoutError(stage)); }, STAGE_TIMEOUT);
      Promise.resolve(promise).then(function (v) { clearTimeout(timer); resolve(v); },
        function (e) { clearTimeout(timer); reject(e); });
    });
  }
  var SRI = {
    "firebase-app-compat.js": "sha384-AQ3POAMqIhwS81FrUH95ekxqBZHeP5tG2JfEL3+7GuTtfRLWnrRh32UxwzM+//A9",
    "firebase-auth-compat.js": "sha384-TnlRYaR4JYz/lpaGuaiU61PjNberSA4vjLjtF+oRC/IkohkJqnWxw5EmDSOt1vA1",
    "firebase-firestore-compat.js": "sha384-qn4Jh88HhJA8dplNQyGjOh9OGI4izVhrfj/qIFgaKcdgOE06pXqIKGlsCILZcLAC"
  };
  function loadScript(src) {
    return withTimeout(new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      var name = src.split("/").pop();
      if (SRI[name]) { s.integrity = SRI[name]; s.crossOrigin = "anonymous"; }
      s.onload = resolve;
      s.onerror = function () {
        var e = new Error("認証の読み込みに失敗しました。通信を確認して再試行してください。");
        e.code = "sdk-load-failed"; reject(e);
      };
      document.head.appendChild(s);
    }), "認証の読み込み");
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
        var fb = { boardAuth: boardApp.auth(), codeAuth: codeApp.auth(), db: codeApp.firestore() };
        var persistence = firebase.auth.Auth.Persistence.SESSION;
        return Promise.all([
          fb.boardAuth.setPersistence(persistence).catch(function () {}),
          fb.codeAuth.setPersistence(persistence).catch(function () {})
        ]).then(function () { return fb; });
      });
    sdkPromise.catch(function () { sdkPromise = null; });
    return sdkPromise;
  }
  function launchToken() {
    try { return sessionStorage.getItem("gakucode-launch") || ""; } catch (e) { return ""; }
  }
  function contractError(message) {
    var err = new Error(message || "GakuCode の契約が確認できませんでした。");
    err.code = "no-contract"; return err;
  }
  function clearProdLocal() {
    try { PROD_KEYS.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf("gakucode-") === 0 || k.indexOf("demo-gakucode-") === 0) {
          localStorage.removeItem(k);
        }
      });
    } catch (e) {}
    try {
      Object.keys(sessionStorage).forEach(function (k) {
        if (k.indexOf("gakucode-") === 0) sessionStorage.removeItem(k);
      });
    } catch (e) {}
  }
  function exchangeToken(idToken) {
    var body = { launchToken: launchToken() };
    if (idToken) body.idToken = idToken;
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, STAGE_TIMEOUT) : null;
    var opts = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
    if (controller) opts.signal = controller.signal;
    return fetch(cfg.tokenExchangeUrl, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.status === 403 || data.error === "no-contract") throw contractError(data.message);
        if (!res.ok || !data.ok || !data.customToken) {
          var err = new Error(data.message || "認証サーバーでエラーが発生しました。再試行してください。");
          err.code = data.error || "exchange-failed"; throw err;
        }
        return data;
      });
    }).catch(function (e) {
      if (e && e.name === "AbortError") throw timeoutError("契約確認");
      if (e && e.code) throw e;
      var err = new Error("契約確認の通信に失敗しました。通信を確認して再試行してください。");
      err.code = "network"; throw err;
    }).then(function (v) { if (timer) clearTimeout(timer); return v; },
      function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function cleanClaimText(v) {
    return (typeof v === "string" && v.indexOf("enc:") !== 0) ? v : "";
  }
  function scheduleRefresh() {
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(function () {
      initFirebase().then(function (fb) {
        if (!fb || !fb.codeAuth.currentUser) return null;
        return fb.codeAuth.currentUser.getIdToken().then(function (idToken) {
          return fetch(String(cfg.tokenExchangeUrl || "").replace(/\/$/, "") + "/session/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idToken },
            body: "{}"
          });
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (res.status === 403) {
              session = null;
              if (refreshTimer) clearInterval(refreshTimer);
              return fb.codeAuth.signOut().catch(function () {}).then(function () {
                try { location.reload(); } catch (e) {}
              });
            }
            if (!res.ok || !data.ok || !data.customToken) return null;
            return fb.codeAuth.signInWithCustomToken(data.customToken).then(function (cred) {
              sessionFromCodeUser(cred.user, data.claims);
            });
          });
        });
      }).catch(function () {});
    }, 20 * 60 * 1000);
  }
  function sessionFromCodeUser(user, claims) {
    claims = claims || {};
    session = {
      demo: false, uid: user.uid,
      email: cleanClaimText(user.email) || cleanClaimText(claims.email),
      displayName: cleanClaimText(user.displayName) || cleanClaimText(claims.name),
      claims: claims
    };
    scheduleRefresh();
    return session;
  }
  function exchangeAndSignIn(fb, idToken) {
    return exchangeToken(idToken).then(function (data) {
      return withTimeout(fb.codeAuth.signInWithCustomToken(data.customToken), "ログイン")
        .then(function (codeCred) {
          try { sessionStorage.removeItem("gakucode-launch"); } catch (e) {}
          clearProdLocal();
          return sessionFromCodeUser(codeCred.user, data.claims);
        });
    });
  }
  function existingSession(fb) {
    return withTimeout(new Promise(function (resolve) {
      var unsub = fb.codeAuth.onAuthStateChanged(function (user) { unsub(); resolve(user); });
    }), "ログイン状態の確認").then(function (user) {
      if (!user) return null;
      return withTimeout(user.getIdTokenResult(), "ログイン状態の確認").then(function (r) {
        if (r.claims.gakucodeContract !== true) return null;
        var authTime = Number(r.claims.auth_time || 0) * 1000;
        if (authTime && Date.now() - authTime < 50 * 60 * 1000) {
          return sessionFromCodeUser(user, r.claims);
        }
        return user.getIdToken().then(function (idToken) {
          return fetch(String(cfg.tokenExchangeUrl || "").replace(/\/$/, "") + "/session/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idToken },
            body: "{}"
          });
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok || !data.ok || !data.customToken) {
              var err = new Error(data.message || "契約が確認できませんでした。");
              err.code = res.status === 403 ? "no-contract" : "exchange-failed";
              throw err;
            }
            return fb.codeAuth.signInWithCustomToken(data.customToken).then(function (cred) {
              return sessionFromCodeUser(cred.user, data.claims);
            });
          });
        });
      });
    });
  }
  function reverifyWithBoard(fb) {
    var boardUser = fb.boardAuth.currentUser;
    if (!boardUser) return Promise.resolve(null);
    return withTimeout(boardUser.getIdToken(), "契約の再確認").then(function (idToken) {
      return exchangeAndSignIn(fb, idToken);
    });
  }
  function describeError(e) {
    if (!e) return "ログイン状態を確認できませんでした。";
    if (e.code === "no-contract") return e.message || "契約が確認できませんでした。学校の管理者に確認してください。";
    if (e.code === "invalid-launch") return "開き直しが必要です。GakuBoardのメニューからもう一度開いてください。";
    if (e.code === "timeout") return e.message;
    return e.message || "ログイン状態を確認できませんでした。再試行してください。";
  }
  function restore() {
    restoreError = null;
    if (!configured) return Promise.resolve(null);
    return withTimeout(initFirebase(), "認証の読み込み").then(function (fb) {
      if (launchToken()) {
        return exchangeAndSignIn(fb, "").catch(function (e) {
          if (e && (e.code === "no-contract" || e.code === "invalid-launch")) {
            session = null; restoreError = describeError(e);
            try { sessionStorage.removeItem("gakucode-launch"); } catch (err) {}
            return fb.codeAuth.signOut().catch(function () {}).then(function () { return null; });
          }
          session = null; restoreError = describeError(e);
          try { sessionStorage.removeItem("gakucode-launch"); } catch (err) {}
          return fb.codeAuth.signOut().catch(function () {}).then(function () { return null; });
        });
      }
      return reverifyWithBoard(fb).then(function (sess) {
        if (sess) return sess;
        return existingSession(fb);
      }).catch(function (e) {
        if (e && e.code === "no-contract") {
          session = null; restoreError = describeError(e);
          return fb.codeAuth.signOut().catch(function () {}).then(function () { return null; });
        }
        session = null; restoreError = describeError(e);
        return fb.codeAuth.signOut().catch(function () {}).then(function () { return null; });
      });
    }).catch(function (e) {
      restoreError = describeError(e);
      return null;
    });
  }
  function signOut() {
    session = null; restoreError = null;
    if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
    clearProdLocal();
    if (!configured) return Promise.resolve();
    return initFirebase().then(function (fb) {
      return Promise.all([
        fb.codeAuth.signOut().catch(function () {}),
        fb.boardAuth.signOut().catch(function () {})
      ]);
    }).catch(function () {});
  }
  window.GakuCodeAuth = {
    signOut: signOut, restore: restore,
    configured: configured, demoForced: demoForced,
    getSession: function () { return session; },
    getRestoreError: function () { return restoreError; },
    getIdToken: function () {
      return withTimeout(initFirebase(), "認証の読み込み").then(function (fb) {
        if (!fb || !fb.codeAuth.currentUser) throw new Error("ログイン状態を確認できませんでした。");
        return withTimeout(fb.codeAuth.currentUser.getIdToken(), "ログイン状態の確認");
      });
    },
    getFirestore: function () {
      return withTimeout(initFirebase(), "認証の読み込み").then(function (fb) { return fb ? fb.db : null; });
    }
  };
})();
