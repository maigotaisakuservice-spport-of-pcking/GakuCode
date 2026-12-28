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
        (window.GakuCodeAuth.configured ? "" : "現在は設定未投入のため、押すとデモログインになります。") +
        "</p></div>";
    },
    home: function () {
      return head("こんにちは", "続きからすぐ再開できます。今日も少しずつ進めましょう。") +
        '<div class="cards">' +
        '<div class="card"><h3>Webコース</h3><p>HTML / CSS / JavaScript<br>レッスン3「ボタンで動かす」</p>' + bar(35) +
        '<p>進捗 35%</p><br><button class="btn" data-go="lesson" data-course="web">続きから</button></div>' +
        '<div class="card"><h3>Pythonコース</h3><p>基礎からデータ分析まで<br>レッスン4「リストと平均」</p>' + bar(40) +
        '<p>進捗 40%</p><br><button class="btn2" data-go="lesson" data-course="py">開く</button></div>' +
        '<div class="card"><h3>タイピング</h3><p>今日の練習 5分<br>正確さ 94%</p><br><button class="btn2" data-go="typing">練習する</button></div>' +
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
        '<div class="chips">' + L.chips.map(function (c) { return '<span class="chip">' + c + "</span>"; }).join("") + "</div>" +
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
      return head("タイピング練習", "下の文字をそのまま入力してください。コードで使う記号にも慣れていきます。") +
        '<div class="kbd" id="typing-target">function count + 1 ;</div>' +
        '<input class="input" id="typing-input" placeholder="ここに入力" autocomplete="off" style="margin-top:14px">' +
        '<p class="msg" id="msg"></p>' +
        '<div class="cards"><div class="card"><h3>速さ</h3><p>82 文字/分</p></div>' +
        '<div class="card"><h3>正確さ</h3><p>94%</p></div></div>';
    },
    works: function () {
      var works = [["自己紹介ページ", "Webコース 章2"], ["おみくじ", "Webコース 章4・作成中"],
        ["テストの平均", "Pythonコース 章4"], ["数当てゲーム", "Pythonコース 作品"]];
      return head("マイ作品", "作ったWebページやプログラムを保存できます。") +
        '<div class="cards">' + works.map(function (w) {
          return '<div class="card"><h3>' + w[0] + "</h3><p>" + w[1] + "</p></div>";
        }).join("") + "</div>";
    },
    teacher: function () {
      return head("1年A組 進捗一覧", "誰がどこまで進んだか、止まっている生徒が分かります。") +
        "<table><tr><th>生徒</th><th class='num'>Web</th><th class='num'>Python</th><th>最終学習</th></tr>" +
        "<tr><td>生徒A</td><td class='num'>35%</td><td class='num'>40%</td><td>今日</td></tr>" +
        "<tr><td>生徒B</td><td class='num'>60%</td><td class='num'>20%</td><td>昨日</td></tr>" +
        "<tr><td>生徒C</td><td class='num'>10%</td><td class='num'>0%</td><td>5日前</td></tr></table>" +
        '<p class="actions"><button class="btn2">CSV出力</button></p>';
    },
    assign: function () {
      return head("課題を配信", "クラス・レッスン・期限を指定します。") +
        '<div class="card" style="max-width:520px">' +
        '<input class="input" value="クラス：1年A組">' +
        '<input class="input" value="課題：Webコース レッスン3〜4">' +
        '<input class="input" value="期限：2027/01/15">' +
        '<button class="btn" id="assign-btn">配信する</button><p class="msg" id="msg"></p></div>';
    },
    detail: function () {
      return head("生徒A の学習記録", "レッスン履歴、作品、タイピングの推移を見られます。") +
        '<div class="cards"><div class="card"><h3>進捗</h3><p>Web 35%／Python 40%</p>' + bar(38) + "</div>" +
        '<div class="card"><h3>作品</h3><p>自己紹介ページ<br>テストの平均</p></div></div>' +
        '<p class="actions"><button class="btn2">作品を開く</button><button class="btn2">コメントを送る</button></p>';
    },
    admin: function () {
      var rows = [["クラス", "12クラス"], ["先生", "18人"], ["生徒", "420人"], ["利用コース", "Web／Python"]];
      return head("学校管理", "クラス・先生・生徒アカウントを管理します。") +
        rows.map(function (r) {
          return '<div class="row"><span>' + r[0] + "</span><small>" + r[1] + "</small></div>";
        }).join("") +
        '<p class="actions"><button class="btn2">名簿CSV取込</button><button class="btn2">招待リンク発行</button></p>';
    }  };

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
        window.GakuCodeAuth.signIn(provider).then(function (r) {
          userPill.textContent = r.demo ? "デモログイン中" : (r.email || "ログイン中");
          current = "home"; render();
        }).catch(function () {
          var m = document.getElementById("login-msg");
          if (m) m.textContent = "ログインに失敗しました。もう一度お試しください。";
        });
      };
    });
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
          window.GakuCodeDB.setLessonDone(curLesson().id);
          setMsg("クリアです。次のレッスンへ進めます。章末のおまけ確認問題も任意でどうぞ。", true);
        } else {
          setMsg("まだ途中です。ヒントを見て直してみましょう。", false);
        }
      };
    }
    var hint = document.getElementById("hint");
    if (hint) hint.onclick = function () { setMsg(curLesson().hint, false); };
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
        setMsg(b.dataset.ok === "1" ? "正解です。" : "惜しい。もう一度考えてみましょう。", b.dataset.ok === "1");
      };
    });
    var ti = document.getElementById("typing-input");
    if (ti) {
      ti.oninput = function () {
        var target = document.getElementById("typing-target").textContent;
        if (ti.value === target) setMsg("入力できました。正確さ 100%", true);
        else if (target.indexOf(ti.value) === 0) setMsg("その調子です。", false);
        else setMsg("文字が違います。ゆっくり正確に。", false);
      };
    }
    var assign = document.getElementById("assign-btn");
    if (assign) assign.onclick = function () { setMsg("配信しました（デモ）。", true); };
  }

  function render() {
    renderNav();
    main.innerHTML = SCREENS[current]();
    bind();
    window.scrollTo(0, 0);
  }
  render();
})();
