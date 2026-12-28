// GakuCode 画面。QUREO（テキストプログラミング）の仕組みを参考に、
// スモールステップ＋ナビの対話＋例→やってみよう、の形で進む。
(function () {
  var main = document.getElementById("main");
  var sidebar = document.getElementById("sidebar");
  var userPill = document.getElementById("user-pill");
  var current = "home";
  var lessonCourse = "web";
  var lessonIndex = { web: 7, py: 18 };

  var NAV = [
    ["共通", [["login", "ログイン"]]],
    ["生徒", [["home", "ホーム"], ["course", "コース詳細"], ["lesson", "レッスン"],
      ["quiz", "おまけ確認問題"], ["typing", "タイピング"], ["works", "マイ作品"]]],
    ["先生", [["teacher", "クラス進捗"], ["assign", "課題配信"], ["detail", "生徒詳細"]]],
    ["管理", [["admin", "学校管理"]]]
  ];

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function head(t, s) { return '<h1>' + t + '</h1><p class="lead">' + s + "</p>"; }
  function bar(p) { return '<div class="bar"><i style="width:' + p + '%"></i></div>'; }
  function guide(t) {
    return '<div class="guide"><div class="face">ナビ</div><div class="bubble"><small>ナビ</small>' + t + "</div></div>";
  }

  var LESSONS = window.GAKUCODE_LESSONS;
  function curLesson() { return LESSONS[lessonCourse][lessonIndex[lessonCourse]]; }
  function doneCount(course) { return LESSONS[course].filter(function (l) { return window.GakuCodeDB.isDone(l.id); }).length; }
  var SCREENS = {
    login: function () {
      return head("ログイン", "GakuBoard と同じアカウントで入れます。Google または Microsoft でログインしてください。") +
        '<div class="card" style="max-width:460px">' +
        '<button class="btn" id="login-google" style="width:100%;margin-bottom:10px">Googleでログイン</button>' +
        '<button class="btn2" id="login-ms" style="width:100%">Microsoftでログイン</button>' +
        '<p class="note" id="login-msg">' +
        (window.GakuCodeAuth.configured ? "契約が有効な学校のアカウントでログインしてください。" : "現在は設定未投入のため、押すとデモログインになります。") +
        "</p>" +
        (window.GakuCodeAuth.demoForced ? "" :
          '<hr style="border:0;border-top:1px solid #dde7e0;margin:16px 0">' +
          '<button class="btn2" id="open-demo" style="width:100%">デモを見る</button>' +
          '<p class="note">契約前でも、デモで全画面とレッスンを体験できます。</p>') +
        "</div>";
    },
    home: function () {
      var webDone = doneCount("web"), pyDone = doneCount("py");
      var webPct = Math.round(webDone / LESSONS.web.length * 100);
      var pyPct = Math.round(pyDone / LESSONS.py.length * 100);
      function nextLesson(course) {
        var l = LESSONS[course].filter(function (x) { return !window.GakuCodeDB.isDone(x.id); })[0];
        return l ? "次はレッスン" + l.num + "「" + l.title + "」" : "全レッスンクリア済み";
      }
      return head("こんにちは", "続きからすぐ再開できます。今日も少しずつ進めましょう。") +
        '<div class="cards">' +
        '<div class="card"><h3>Webコース</h3><p>HTML / CSS / JavaScript<br>' + nextLesson("web") + "</p>" + bar(webPct) +
        "<p>進捗 " + webPct + "%（" + webDone + "/" + LESSONS.web.length + '）</p><br><button class="btn" data-go="lesson" data-course="web">続きから</button></div>' +
        '<div class="card"><h3>Pythonコース</h3><p>基礎からデータ分析まで<br>' + nextLesson("py") + "</p>" + bar(pyPct) +
        "<p>進捗 " + pyPct + "%（" + pyDone + "/" + LESSONS.py.length + '）</p><br><button class="btn2" data-go="lesson" data-course="py">開く</button></div>' +
        '<div class="card"><h3>タイピング</h3><p>60秒の練習で<br>正確さと速さを測ります</p><br><button class="btn2" data-go="typing">練習する</button></div>' +
        '<div class="card"><h3>マイ作品</h3><p>作ったページやプログラム<br>保存して見返せます</p><br><button class="btn2" data-go="works">作品を見る</button></div></div>';
    },
    course: function () {
      function list(course, name) {
        var html = "<h3 style='margin:18px 0 8px'>" + name + "（全" + LESSONS[course].length + "レッスン・クリア " + doneCount(course) + "）</h3>";
        var lastChapter = "";
        LESSONS[course].forEach(function (l, i) {
          if (l.chapter !== lastChapter) { html += '<div class="nav-group">' + l.chapter + "</div>"; lastChapter = l.chapter; }
          var done = window.GakuCodeDB.isDone(l.id);
          html += '<div class="row"><span>' + l.num + ". " + l.title + '</span><span><span class="tag' + (done ? " ok" : "") + '">' + (done ? "クリア" : "未クリア") + '</span> <button class="btn2 open-lesson" data-course="' + course + '" data-index="' + i + '">開く</button></span></div>';
        });
        return html;
      }
      return head("コース詳細", "スモールステップで少しずつ進みます。各章の終わりにおまけ確認問題と復習があります。") +
        list("web", "Webコース HTML/CSS/JavaScript") + list("py", "Pythonコース");
    },
    lesson: function () {
      var L = curLesson();
      var done = window.GakuCodeDB.isDone(L.id);
      return head((lessonCourse === "web" ? "Web" : "Python") + " レッスン" + L.num + "「" + L.title + "」", L.chapter + "／" + L.mission) +
        '<div class="steps"><span class="step-chip">1 説明</span><span class="step-chip now">2 例を実行</span>' +
        '<span class="step-chip">3 やってみよう</span><span class="step-chip">4 チェック</span></div>' +
        guide(L.guide) +
        (L.steps ? '<div class="card"><h3>手順</h3><ol style="margin:0;padding-left:22px;line-height:1.9">' + L.steps.map(function (st) { return "<li>" + st + "</li>"; }).join("") + "</ol></div>" : "") +
        '<div class="chips">' + L.chips.map(function (c) { return '<span class="chip">' + c + "</span>"; }).join("") +
        (L.curriculum ? '<span class="chip" style="background:#e6f0ff">学習指導要領：' + L.curriculum + "</span>" : "") + "</div>" +
        (L.fun ? '<div class="card" style="background:#fff8e6"><h3>選んで挑戦（指示通りだけじゃつまらないから）</h3><p>' +
          (L.choice ? L.choice.join("<br>") + "<br><br>" : "") + L.fun + "</p></div>" : "") +
        '<div class="panes"><div class="pane"><div class="pane-head"><span>' + L.file + '</span><span>コード（書き換えられます）</span></div>' +
        '<textarea class="code" id="code" spellcheck="false">' + esc(L.code) + "</textarea></div>" +
        '<div class="pane"><div class="pane-head"><span>' + (lessonCourse === "web" ? "プレビュー" : "出力") + '</span><span>実行結果</span></div>' +
        (lessonCourse === "web"
          ? '<iframe class="preview" id="preview" title="プレビュー" sandbox="allow-scripts"></iframe>'
          : '<div class="output" id="output">「実行する」を押すと、ここに結果が出ます。</div>') +
        "</div></div>" +
        '<div class="actions"><button class="btn" id="run">実行する</button>' +
        '<button class="btn2" id="check">できたかチェック</button>' +
        '<button class="btn2" id="hint">ヒント</button>' +
        '<button class="btn2" id="save-work">作品として保存</button>' +
        "<button class=\"btn2\" id=\"prev-lesson\">前のレッスン</button>" +
        "<button class=\"btn2\" id=\"next-lesson\">次のレッスン</button>" +
        '<button class="btn2" id="switch-course">' + (lessonCourse === "web" ? "Pythonコースへ" : "Webコースへ") + "</button></div>" +
        '<p class="msg' + (done ? " ok" : "") + '" id="msg">' + (done ? "このレッスンはクリア済みです。" : "") + "</p>";
    },
    quiz: function () {
      var L = curLesson();
      var q = L.quiz || { q: "確認問題", options: ["A", "B", "C"], answerIndex: 0 };
      var letters = ["A", "B", "C", "D"];
      return head("おまけ確認問題", (lessonCourse === "web" ? "Web" : "Python") + " レッスン" + L.num + "「" + L.title + "」の確認です。任意クイズで、成績の中心にはしません。") +
        guide("1問だけ確認しましょう。") +
        '<div class="card"><h3>' + q.q + "</h3><p>" +
        q.options.map(function (o, i) {
          return '<button class="btn2 quiz-opt" data-ok="' + (i === q.answerIndex ? "1" : "0") + '" style="width:100%;text-align:left;margin-bottom:8px">' + letters[i] + ". " + o + "</button>";
        }).join("") +
        '</p><p class="msg" id="msg"></p></div>';
    },
    typing: function () {
      return head("タイピング練習", "e-typing風の普通のタイピング練習です。正確さと速さを測ります。右下の「キーボード」ボタンで指の置き方も見られます。") +
        '<div class="card">' +
        '<div class="typing-stats">' +
        '<div class="stat">残り時間<b id="t-time">60</b></div>' +
        '<div class="stat">入力文字数<b id="t-count">0</b></div>' +
        '<div class="stat">正確さ<b id="t-acc">-%</b></div>' +
        '<div class="stat">速さ（文字/分）<b id="t-speed">0</b></div>' +
        "</div>" +
        '<p class="typing-target" id="typing-target"></p>' +
        '<input class="input" id="typing-input" placeholder="ここに入力（スタートを押すと始まります）" autocomplete="off" disabled>' +
        '<p class="actions"><button class="btn" id="typing-start">スタート（60秒）</button></p>' +
        '<p class="msg" id="msg"></p><div id="t-result"></div></div>';
    },
    works: function () {
      return head("マイ作品", "作ったWebページやプログラムを保存できます。レッスン画面の「作品として保存」から追加できます。") +
        '<div id="works-list"><p class="lead">読み込んでいます…</p></div>';
    },
    teacher: function () {
      return head("クラス進捗一覧", "誰がどこまで進んだか、止まっている生徒が分かります。") +
        '<div id="teacher-list"><p class="lead">読み込んでいます…</p></div>';
    },
    assign: function () {
      return head("課題を配信", "クラス・レッスン範囲・期限を指定します。") +
        '<div class="card" style="max-width:560px">' +
        '<label>クラスID<input class="input" id="assign-class" placeholder="例: class-1a"></label>' +
        '<label>課題名<input class="input" id="assign-title" placeholder="例: Webコース レッスン3〜4"></label>' +
        '<label>コース<select class="input" id="assign-course"><option value="web">Web</option><option value="python">Python</option></select></label>' +
        '<label>レッスン範囲<input class="input" id="assign-from" type="number" min="1" max="100" placeholder="開始"> ' +
        '<input class="input" id="assign-to" type="number" min="1" max="100" placeholder="終了"></label>' +
        '<label>期限<input class="input" id="assign-due" type="date"></label>' +
        '<button class="btn" id="assign-btn">配信する</button><p class="msg" id="msg"></p></div>' +
        '<h3 style="margin:20px 0 8px">配信済みの課題</h3><div id="assign-list"><p class="lead">読み込んでいます…</p></div>';
    },
    detail: function () {
      var webDone = doneCount("web"), pyDone = doneCount("py");
      var pct = Math.round((webDone + pyDone) / (LESSONS.web.length + LESSONS.py.length) * 100);
      return head("学習記録", "レッスン履歴、作品、タイピングの推移を見られます。") +
        '<div class="cards"><div class="card"><h3>進捗</h3><p>Web ' + webDone + "/" + LESSONS.web.length +
        "／Python " + pyDone + "/" + LESSONS.py.length + "</p>" + bar(pct) + "<p>" + pct + '%</p></div>' +
        '<div class="card"><h3>タイピング直近</h3><div id="detail-typing"><p>読み込んでいます…</p></div></div>' +
        '<div class="card"><h3>作品</h3><div id="detail-works"><p>読み込んでいます…</p></div></div></div>';
    },
    admin: function () {
      var sess = window.GakuCodeAuth.getSession();
      var claims = (sess && sess.claims) || {};
      var rows = [
        ["利用コース", "Web／Python（各100レッスン）"],
        ["あなたの役割", claims.role || (sess && sess.demo ? "デモ" : "未ログイン")],
        ["学校ID", claims.schoolId || "-"],
        ["テナントID", claims.tenantId || "-"],
        ["契約", claims.gakucodeContract ? "有効" : (sess && sess.demo ? "デモ" : "未確認")]
      ];
      return head("学校管理", "契約・学校・役割は GakuBoard 側で管理され、ここでは確認のみできます。") +
        rows.map(function (r) {
          return '<div class="row"><span>' + r[0] + "</span><small>" + esc(r[1]) + "</small></div>";
        }).join("");
    }
  };

  function renderNav() {
    sidebar.innerHTML = NAV.map(function (g) {
      return '<div class="nav-group">' + g[0] + "</div>" + g[1].map(function (item) {
        return '<button class="nav-btn' + (current === item[0] ? " on" : "") + '" data-screen="' + item[0] + '">' + item[1] + "</button>";
      }).join("");
    }).join("");
    sidebar.querySelectorAll(".nav-btn").forEach(function (b) {
      b.onclick = function () { current = b.dataset.screen; render(); };
    });
  }

  function setMsg(text, ok) {
    var m = document.getElementById("msg");
    if (m) { m.textContent = text; m.className = "msg" + (ok ? " ok" : ""); }
  }

  var pyodidePromise = null;
  function runPython(code) {
    var out = document.getElementById("output");
    out.textContent = "Pythonを読み込んでいます…";
    if (!pyodidePromise) {
      pyodidePromise = new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
        s.onload = function () { resolve(window.loadPyodide()); };
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
    return pyodidePromise.then(function (py) {
      var lines = [];
      py.setStdout({ batched: function (t) { lines.push(t); } });
      return py.runPythonAsync(code).then(function () {
        out.textContent = lines.join("\n") || "（出力なし）";
        return out.textContent;
      });
    }).catch(function (e) {
      out.textContent = "実行できませんでした。ネットワーク接続を確認してください。\n" + e;
      return "";
    });
  }


  function loadWorks() {
    var el = document.getElementById("works-list");
    if (!el) return;
    window.GakuCodeDB.listWorks().then(function (works) {
      if (!works.length) {
        el.innerHTML = '<div class="card"><p>まだ作品がありません。レッスン画面の「作品として保存」から追加できます。</p></div>';
        return;
      }
      el.innerHTML = '<div class="cards">' + works.map(function (w) {
        return '<div class="card"><h3>' + esc(w.title) + "</h3><p>" +
          (w.course === "python" ? "Python" : "Web") + "／" + esc(String(w.updatedAt || "").slice(0, 10)) +
          '</p><p class="actions"><button class="btn2 work-open" data-id="' + esc(w.id) + '">コードを見る</button>' +
          '<button class="btn2 work-delete" data-id="' + esc(w.id) + '">削除</button></p>' +
          '<pre class="output" style="display:none;white-space:pre-wrap"></pre></div>';
      }).join("") + "</div>";
      el.querySelectorAll(".work-open").forEach(function (b) {
        b.onclick = function () {
          var w = works.filter(function (x) { return x.id === b.dataset.id; })[0];
          var pre = b.closest(".card").querySelector("pre");
          pre.textContent = w ? w.code : "";
          pre.style.display = pre.style.display === "none" ? "block" : "none";
        };
      });
      el.querySelectorAll(".work-delete").forEach(function (b) {
        b.onclick = function () {
          window.GakuCodeDB.deleteWork(b.dataset.id).then(loadWorks).catch(function () {});
        };
      });
    }).catch(function () {
      el.innerHTML = '<div class="card"><p>作品を読み込めませんでした。ログイン状態を確認してください。</p></div>';
    });
  }

  function loadTeacher() {
    var el = document.getElementById("teacher-list");
    if (!el) return;
    window.GakuCodeDB.listSchoolProgress().then(function (rows) {
      if (rows === null) {
        el.innerHTML = "<table><tr><th>生徒</th><th class='num'>Web</th><th class='num'>Python</th><th>最終学習</th></tr>" +
          "<tr><td>生徒A（デモ）</td><td class='num'>35%</td><td class='num'>40%</td><td>今日</td></tr>" +
          "<tr><td>生徒B（デモ）</td><td class='num'>60%</td><td class='num'>20%</td><td>昨日</td></tr></table>" +
          '<p class="note">デモ表示です。本番では自校の実進捗が集計表示されます。</p>';
        return;
      }
      if (!rows.length) {
        el.innerHTML = '<div class="card"><p>まだ進捗データがありません。</p></div>';
        return;
      }
      var byUid = {};
      rows.forEach(function (r) {
        if (!byUid[r.uid]) byUid[r.uid] = { web: 0, python: 0, last: "" };
        if (r.done) byUid[r.uid][r.course === "python" ? "python" : "web"] += 1;
        if (String(r.updatedAt || "") > byUid[r.uid].last) byUid[r.uid].last = String(r.updatedAt || "");
      });
      el.innerHTML = "<table><tr><th>生徒UID</th><th class='num'>Web</th><th class='num'>Python</th><th>最終学習</th></tr>" +
        Object.keys(byUid).map(function (u) {
          var a = byUid[u];
          return "<tr><td>" + esc(u) + "</td><td class='num'>" + a.web + "/" + LESSONS.web.length +
            "</td><td class='num'>" + a.python + "/" + LESSONS.py.length + "</td><td>" +
            esc(a.last.slice(0, 10)) + "</td></tr>";
        }).join("") + "</table>";
    }).catch(function () {
      el.innerHTML = '<div class="card"><p>進捗を読み込めませんでした。先生権限と通信を確認してください。</p></div>';
    });
  }

  function loadAssignments() {
    var el = document.getElementById("assign-list");
    if (!el) return;
    window.GakuCodeDB.listAssignments().then(function (rows) {
      el.innerHTML = rows.length ? rows.map(function (a) {
        return '<div class="row"><span>' + esc(a.title || "(無題)") + "（" + esc(a.classId || "-") + "）</span><small>期限 " +
          esc(a.dueDate || "-") + "</small></div>";
      }).join("") : '<p class="lead">配信済みの課題はありません。</p>';
    }).catch(function () {
      el.innerHTML = '<p class="lead">課題を読み込めませんでした。</p>';
    });
  }

  function loadDetail() {
    var t = document.getElementById("detail-typing");
    var w = document.getElementById("detail-works");
    if (!t && !w) return;
    if (t) {
      window.GakuCodeDB.listTypingResults().then(function (rows) {
        t.innerHTML = rows.length
          ? "<p>直近: ランク " + esc(rows[0].rank || "-") + "／正確さ " + esc(rows[0].accuracy) +
            "%／速さ " + esc(rows[0].speed) + "文字/分<br><small>" + esc(String(rows[0].createdAt || "").slice(0, 10)) + "</small></p>"
          : "<p>まだ記録がありません。</p>";
      }).catch(function () { t.innerHTML = "<p>読み込めませんでした。</p>"; });
    }
    if (w) {
      window.GakuCodeDB.listWorks().then(function (works) {
        w.innerHTML = works.length
          ? "<p>" + works.slice(0, 5).map(function (x) { return esc(x.title); }).join("<br>") + "</p>"
          : "<p>まだ作品がありません。</p>";
      }).catch(function () { w.innerHTML = "<p>読み込めませんでした。</p>"; });
    }
  }

  function bind() {
    main.querySelectorAll("[data-go]").forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.course) lessonCourse = b.dataset.course;
        current = b.dataset.go; render();
      };
    });
    ["google", "ms"].forEach(function (kind) {
      var btn = document.getElementById("login-" + kind);
      if (!btn) return;
      btn.onclick = function () {
        var provider = kind === "ms" ? "microsoft" : "google";
        var m = document.getElementById("login-msg");
        if (m) m.textContent = "ログイン中…";
        window.GakuCodeAuth.signIn(provider).then(function (r) {
          return window.GakuCodeDB.loadProgress().then(function () { return r; });
        }).then(function (r) {
          userPill.textContent = r.demo ? "デモモード" : (r.displayName || r.email || "ログイン中");
          current = "home"; render();
        }).catch(function (err) {
          var m2 = document.getElementById("login-msg");
          if (!m2) return;
          m2.textContent = err && err.code === "no-contract"
            ? "契約が必要です。GakuCode の契約が有効な学校のアカウントでログインしてください。契約状況は学校管理者・GakuBoard スーパー管理で確認できます。"
            : "ログインに失敗しました。もう一度お試しください。";
        });
      };
    });
    var openDemo = document.getElementById("open-demo");
    if (openDemo) {
      openDemo.onclick = function () {
        try { sessionStorage.setItem("gakucode-demo-entry", "1"); } catch (e) {}
        location.href = "demo/";
      };
    }
    var run = document.getElementById("run");
    if (run) {
      run.onclick = function () {
        var code = document.getElementById("code").value;
        if (lessonCourse === "web") {
          document.getElementById("preview").srcdoc =
            "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'>" +
            "<style>body{font-family:sans-serif;padding:18px}button{padding:9px 18px;font-size:15px}" +
            "#num{font-size:30px;font-weight:800}</style></head><body>" + code + "</body></html>";
          setMsg("実行しました。プレビューのボタンを押してみましょう。", true);
        } else {
          runPython(code).then(function () { setMsg("実行しました。出力を確認しましょう。", true); });
        }
      };
    }
    var check = document.getElementById("check");
    if (check) {
      check.onclick = function () {
        var code = document.getElementById("code").value;
        var ok = new RegExp(curLesson().check).test(code);
        if (ok) {
          window.GakuCodeDB.setLessonDone(curLesson().id).then(function () {
            setMsg("クリアです。進捗を保存しました。次のレッスンへ進めます。", true);
          }).catch(function () {
            setMsg("クリアです。ただし進捗の保存に失敗しました。通信を確認してください。", false);
          });
        } else {
          setMsg("まだ途中です。ヒントを見て直してみましょう。", false);
        }
      };
    }
    var hint = document.getElementById("hint");
    if (hint) hint.onclick = function () { setMsg(curLesson().hint, false); };
    var saveWork = document.getElementById("save-work");
    if (saveWork) {
      saveWork.onclick = function () {
        var L = curLesson();
        window.GakuCodeDB.saveWork({
          title: L.title + "（レッスン" + L.num + "）",
          course: lessonCourse === "py" ? "python" : "web",
          lessonId: L.id,
          code: document.getElementById("code").value
        }).then(function () {
          setMsg("作品として保存しました。マイ作品から見返せます。", true);
        }).catch(function () {
          setMsg("作品の保存に失敗しました。ログイン状態と通信を確認してください。", false);
        });
      };
    }
    var sw = document.getElementById("switch-course");
    if (sw) sw.onclick = function () { lessonCourse = lessonCourse === "web" ? "py" : "web"; render(); };
    main.querySelectorAll(".open-lesson").forEach(function (b) {
      b.onclick = function () { lessonCourse = b.dataset.course; lessonIndex[lessonCourse] = Number(b.dataset.index); current = "lesson"; render(); };
    });
    var prev = document.getElementById("prev-lesson");
    if (prev) prev.onclick = function () { lessonIndex[lessonCourse] = Math.max(0, lessonIndex[lessonCourse] - 1); render(); };
    var next = document.getElementById("next-lesson");
    if (next) next.onclick = function () { lessonIndex[lessonCourse] = Math.min(LESSONS[lessonCourse].length - 1, lessonIndex[lessonCourse] + 1); render(); };
    main.querySelectorAll(".quiz-opt").forEach(function (b) {
      b.onclick = function () {
        var correct = b.dataset.ok === "1";
        window.GakuCodeDB.saveQuizResult({ lessonId: curLesson().id, correct: correct }).catch(function () {});
        setMsg(correct ? "正解です。" : "惜しい。もう一度考えてみましょう。", correct);
      };
    });
    var tStart = document.getElementById("typing-start");
    if (tStart) {
      var PHRASES = [
        "the quick brown fox jumps over the lazy dog",
        "practice makes perfect every single day",
        "print hello world and run the program",
        "function start game and count the score",
        "learning to type fast is very useful",
        "open the file and save your work today",
        "web pages are made with html and css",
        "python is a friendly programming language",
        "check the answer and try one more time",
        "good typing helps you write code faster"
      ];
      var tState = null;
      function tRender() {
        var el = document.getElementById("typing-target");
        var phrase = tState.phrase, typed = tState.typed;
        el.innerHTML = phrase.split("").map(function (ch, i) {
          var cls = i < typed.length ? (typed[i] === ch ? "ok" : "ng") : (i === typed.length ? "cur" : "");
          return '<span class="' + cls + '">' + (ch === " " ? "&nbsp;" : ch) + "</span>";
        }).join("");
        var total = tState.correct + tState.miss;
        document.getElementById("t-count").textContent = total;
        document.getElementById("t-acc").textContent = total ? Math.round(tState.correct / total * 100) + "%" : "-%";
        var elapsed = (Date.now() - tState.startAt) / 60000;
        document.getElementById("t-speed").textContent = elapsed > 0 ? Math.round(total / elapsed) : 0;
      }
      function tFinish() {
        clearInterval(tState.timer);
        var input = document.getElementById("typing-input");
        input.disabled = true;
        var total = tState.correct + tState.miss;
        var acc = total ? Math.round(tState.correct / total * 100) : 0;
        var speed = total; // 60秒なので文字数=文字/分
        var score = Math.round(speed * acc / 100);
        var rank = score >= 220 ? "S" : score >= 170 ? "A" : score >= 120 ? "B" : score >= 80 ? "C" : score >= 45 ? "D" : "E";
        document.getElementById("t-result").innerHTML =
          '<p class="rank">ランク ' + rank + "</p><p>入力 " + total + "文字／正確さ " + acc + "%／速さ " + speed + "文字/分</p>";
        window.GakuCodeDB.saveTypingResult({
          total: total, correct: tState.correct, miss: tState.miss,
          accuracy: acc, speed: speed, rank: rank
        }).catch(function () {});
        setMsg("おつかれさまでした。結果を保存しました。もう一度挑戦できます。", true);
        tStart.disabled = false;
      }
      tStart.onclick = function () {
        var input = document.getElementById("typing-input");
        tState = { phrase: PHRASES[Math.floor(Math.random() * PHRASES.length)], typed: "", correct: 0, miss: 0, startAt: Date.now(), remain: 60, timer: null };
        input.disabled = false; input.value = ""; input.focus();
        tStart.disabled = true;
        document.getElementById("t-result").innerHTML = "";
        document.getElementById("t-time").textContent = 60;
        tRender();
        tState.timer = setInterval(function () {
          tState.remain -= 1;
          document.getElementById("t-time").textContent = Math.max(0, tState.remain);
          tRender();
          if (tState.remain <= 0) tFinish();
        }, 1000);
      };
      document.getElementById("typing-input").oninput = function (e) {
        if (!tState) return;
        var v = e.target.value;
        if (v.length > tState.typed.length) {
          var ch = v[v.length - 1];
          if (ch === tState.phrase[tState.typed.length]) tState.correct += 1; else tState.miss += 1;
        }
        tState.typed = v;
        if (v === tState.phrase) {
          tState.phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
          tState.typed = ""; e.target.value = "";
        }
        tRender();
      };
    }
    var assign = document.getElementById("assign-btn");
    if (assign) {
      assign.onclick = function () {
        window.GakuCodeDB.createAssignment({
          classId: document.getElementById("assign-class").value.trim(),
          title: document.getElementById("assign-title").value.trim(),
          course: document.getElementById("assign-course").value,
          lessonFrom: Number(document.getElementById("assign-from").value) || null,
          lessonTo: Number(document.getElementById("assign-to").value) || null,
          dueDate: document.getElementById("assign-due").value
        }).then(function () {
          setMsg("課題を配信しました。", true);
          loadAssignments();
        }).catch(function () {
          setMsg("配信に失敗しました。先生権限と通信を確認してください。", false);
        });
      };
    }
    loadWorks();
    loadTeacher();
    loadAssignments();
    loadDetail();
  }

  function render() {
    renderNav();
    main.innerHTML = SCREENS[current]();
    bind();
    window.scrollTo(0, 0);
  }

  // キーボードマニュアル（右下ボタンで開く。Windows / iPad 両対応）
  function keyHtml(label, sub, cls) {
    return '<div class="key ' + (cls || "") + '">' + label + (sub ? "<small>" + sub + "</small>" : "") + "</div>";
  }
  function kbBoard(kind) {
    // 指の色: f1左小指 f2左薬指 f3左中指 f4左人差し指 f5右人差し指 f6右中指 f7右薬指 f8右小指
    var rows = [
      [["1","f1"],["2","f2"],["3","f3"],["4","f4"],["5","f4"],["6","f5"],["7","f5"],["8","f6"],["9","f7"],["0","f8"],["-","f8"],["=","f8"]],
      [["Q","f1"],["W","f2"],["E","f3"],["R","f4"],["T","f4"],["Y","f5"],["U","f5"],["I","f6"],["O","f7"],["P","f8"]],
      [["A","f1"],["S","f2"],["D","f3"],["F","f4"],["G","f4"],["H","f5"],["J","f5"],["K","f6"],["L","f7"],[";","f8"]],
      [["Z","f1"],["X","f2"],["C","f3"],["V","f4"],["B","f4"],["N","f5"],["M","f5"],[",","f6"],[".","f7"],["/","f8"]]
    ];
    var html = '<div class="kb-board">';
    if (kind === "windows") {
      html += '<div class="kb-row">' + keyHtml("Esc","","") + keyHtml("半角/全角","漢字切替","wide") +
        ["F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12"].map(function (f) { return keyHtml(f,"",""); }).join("") + "</div>";
    }
    rows.forEach(function (row, ri) {
      html += '<div class="kb-row">';
      if (kind === "windows" && ri === 2) html += keyHtml("Caps","英数","wide");
      if (kind === "ipad" && ri === 2) html += keyHtml("⇧","シフト","wide");
      html += row.map(function (k) { return keyHtml(k[0], (k[0] === "F" || k[0] === "J") ? "突起" : "", k[1]); }).join("");
      if (kind === "windows" && ri === 1) html += keyHtml("Enter","決定","wide");
      if (kind === "ipad" && ri === 1) html += keyHtml("⌫","消す","wide");
      html += "</div>";
    });
    html += '<div class="kb-row">' +
      (kind === "windows"
        ? keyHtml("Ctrl","","wide") + keyHtml("Win","","") + keyHtml("Alt","","") + keyHtml("無変換","","wide") +
          keyHtml("スペース","変換・空白","space") + keyHtml("変換","","wide") + keyHtml("かな","","") + keyHtml("←↑↓→","矢印","wide")
        : keyHtml("123","数字・記号","wide") + keyHtml("🌐","キーボード切替","") + keyHtml("スペース","変換・空白","space") +
          keyHtml("return","決定・改行","wide") + keyHtml("⌨","キーボードを閉じる","")) +
      "</div></div>";
    return html;
  }
  function kbManual(kind) {
    var common =
      '<div class="kb-legend">' +
      '<span style="background:#ffe3e0">小指</span><span style="background:#ffefd6">薬指</span>' +
      '<span style="background:#fff7cc">中指</span><span style="background:#e2f4d9">左・人差し指</span>' +
      '<span style="background:#d9f0ff">右・人差し指</span><span style="background:#e6e0ff">中指</span>' +
      '<span style="background:#ffe0f2">薬指</span><span style="background:#e8e8e8">小指</span></div>' +
      "<p><b>ホームポジション</b>：左手の人差し指を <b>F</b>、右手の人差し指を <b>J</b> に置きます（FとJには小さな突起があります）。" +
      "他の指は A S D ／ K L ; に自然に置き、打ったらホームポジションに戻ります。画面を見て、手元は見ないのが目標です。</p>";
    if (kind === "windows") {
      return kbBoard("windows") + common +
        "<h3>Windowsキーボードの使い方</h3><ul style='line-height:1.9'>" +
        "<li><b>半角/全角</b>：日本語入力と英字入力の切替</li>" +
        "<li><b>スペース</b>：変換候補を出す／空白を入れる。変換中は <b>Enter</b> で確定</li>" +
        "<li><b>Ctrl + C / V / X</b>：コピー／貼り付け／切り取り</li>" +
        "<li><b>Ctrl + Z</b>：元に戻す　<b>Ctrl + S</b>：保存</li>" +
        "<li><b>Shift + 文字</b>：大文字や記号（! ? 等）</li>" +
        "<li><b>Tab</b>：次の入力欄へ移動／字下げ</li></ul>";
    }
    return kbBoard("ipad") + common +
      "<h3>iPadキーボードの使い方</h3><ul style='line-height:1.9'>" +
      "<li><b>🌐（地球儀）</b>：日本語／英語などキーボードの切替。長押しで一覧から選べます</li>" +
      "<li><b>123</b>：数字・記号キーボードへ切替。ABCで文字に戻ります</li>" +
      "<li><b>⇧（シフト）</b>：大文字。2回タップで大文字固定（Caps Lock）</li>" +
      "<li><b>スペース</b>：変換候補を出す／空白を入れる。候補は画面上部から選べます</li>" +
      "<li><b>return</b>：決定・改行　<b>⌫</b>：1文字消す（長押しで連続削除）</li>" +
      "<li><b>キーを長押し</b>：似た記号やアクセント付き文字が選べます</li>" +
      "<li>外付けキーボードを接続した場合は、Windows版の指の置き方と同じで大丈夫です</li></ul>";
  }
  function setupKeyboardManual() {
    var fab = document.createElement("button");
    fab.className = "kb-fab";
    fab.textContent = "⌨ キーボード";
    fab.title = "キーボードマニュアルを開く";
    var overlay = document.createElement("div");
    overlay.className = "kb-overlay";
    overlay.innerHTML =
      '<div class="kb-modal"><div style="display:flex;justify-content:space-between;align-items:center">' +
      "<h2 style='margin:0'>キーボードマニュアル</h2>" +
      '<button class="btn2" id="kb-close">閉じる</button></div>' +
      '<div class="kb-tabs"><button class="kb-tab on" data-kb="windows">Windows</button>' +
      '<button class="kb-tab" data-kb="ipad">iPad</button></div>' +
      '<div id="kb-body"></div></div>';
    document.body.appendChild(fab);
    document.body.appendChild(overlay);
    var body = overlay.querySelector("#kb-body");
    body.innerHTML = kbManual("windows");
    fab.onclick = function () { overlay.classList.add("open"); };
    overlay.querySelector("#kb-close").onclick = function () { overlay.classList.remove("open"); };
    overlay.onclick = function (e) { if (e.target === overlay) overlay.classList.remove("open"); };
    overlay.querySelectorAll(".kb-tab").forEach(function (t) {
      t.onclick = function () {
        overlay.querySelectorAll(".kb-tab").forEach(function (x) { x.classList.remove("on"); });
        t.classList.add("on");
        body.innerHTML = kbManual(t.dataset.kb);
      };
    });
  }

  // 入口ゲート: GakuCodeはGakuBoard契約者向けサービス。
  // GakuBoard経由（起動トークン付き）でないアクセスは入れない。
  // 本番では起動トークンをサーバーで検証し、契約確認後にのみ
  // GakuCodeプロジェクト用カスタムトークンを発行する（firebase/DB-DESIGN.md）。
  function checkLaunchGate() {
    try {
      var params = new URLSearchParams(location.search);
      var hash = new URLSearchParams(location.hash.replace(/^#/, ""));
      var launch = params.get("launch") || hash.get("launch");
      if (launch) {
        sessionStorage.setItem("gakucode-launch", launch);
        history.replaceState(null, "", location.pathname);
        return true;
      }
      if (sessionStorage.getItem("gakucode-launch")) return true;
      if (document.referrer) {
        var refHost = new URL(document.referrer).hostname;
        if (refHost === "gakuboard.f5.si") return true;
      }
    } catch (e) { /* ゲート判定失敗時は閉じる */ }
    return false;
  }
  function showGateBlocked() {
    sidebar.innerHTML = "";
    userPill.style.display = "none";
    main.innerHTML =
      '<div class="card" style="max-width:680px;margin:40px auto;padding:36px">' +
      '<p style="text-align:center"><span class="tag" style="background:#ffe9e7;color:#b42318;font-size:15px;padding:6px 14px">アクセスできません</span></p>' +
      '<h1 style="text-align:center">このページからは入れません</h1>' +
      '<p class="lead" style="text-align:center">GakuCodeは、GakuBoardをご契約の学校向けサービスです。</p>' +
      '<div style="background:#f4f8f5;border-radius:14px;padding:18px 22px;line-height:1.9">' +
      "<b>入り方</b><ol style='margin:6px 0 0;padding-left:22px'>" +
      "<li>GakuBoardにログインする</li>" +
      "<li>GakuBoardのメニューから「GakuCode」を開く</li>" +
      "<li>契約が有効な学校・クラスであれば、そのまま学習を始められます</li></ol></div>" +
      "<p>このURLを直接開いたり、ブックマークから開いたりしても、ログインや学習はできません。" +
      "契約・利用可否は、GakuBoardのスーパー管理で管理されています。</p>" +
      '<p class="actions" style="justify-content:center"><a class="btn" href="https://gakuboard.f5.si/" style="text-decoration:none">GakuBoardを開く</a></p>' +
      "</div>";
  }

  // デモ入口ゲート: demo/ への直接アクセスは入れない。
  // 本体のログイン画面「デモを見る」から来た場合のみ
  // （クリック時に sessionStorage フラグを立てる。リファラー判定も併用）。
  function checkDemoGate() {
    try {
      if (sessionStorage.getItem("gakucode-demo-entry") === "1") return true;
      if (document.referrer) {
        var refHost = new URL(document.referrer).hostname;
        if (refHost === "gakucode.gakuboard.f5.si" || refHost === location.hostname) return true;
      }
    } catch (e) { /* 判定失敗時は閉じる */ }
    return false;
  }
  function showDemoGateBlocked() {
    sidebar.innerHTML = "";
    userPill.style.display = "none";
    main.innerHTML =
      '<div class="card" style="max-width:680px;margin:40px auto;padding:36px">' +
      '<p style="text-align:center"><span class="tag" style="background:#ffe9e7;color:#b42318;font-size:15px;padding:6px 14px">アクセスできません</span></p>' +
      '<h1 style="text-align:center">デモへは本体から入ってください</h1>' +
      '<p class="lead" style="text-align:center">このURLへ直接アクセスしても、デモは開けません。</p>' +
      "<p>GakuCode 本体のログイン画面にある「デモを見る」から入ると、全画面とレッスンを体験できます。" +
      "ご契約校の方は、GakuBoard のメニューから GakuCode を開いてください。</p>" +
      '<p class="actions" style="justify-content:center"><a class="btn" href="../" style="text-decoration:none">GakuCode 本体トップへ</a></p>' +
      "</div>";
  }

  setupKeyboardManual();

  if (window.GakuCodeAuth.demoForced) {
    // demo/ 配下: デモモード強制。本番の契約データには触れない。
    if (checkDemoGate()) {
      userPill.textContent = "デモモード";
      render();
    } else {
      showDemoGateBlocked();
    }
  } else if (checkLaunchGate()) {
    userPill.textContent = window.GakuCodeAuth.configured ? "ログイン前" : "設定未投入";
    // 本番セッションが残っていれば復元して進捗を読み込む。
    window.GakuCodeAuth.restore().then(function (sess) {
      if (sess) {
        userPill.textContent = sess.displayName || sess.email || "ログイン中";
        return window.GakuCodeDB.loadProgress();
      }
    }).catch(function () {}).then(function () { render(); });
  } else {
    showGateBlocked();
  }
})();
