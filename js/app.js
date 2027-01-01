(function () {
  var main = document.getElementById("main");
  var sidebar = document.getElementById("sidebar");
  var userPill = document.getElementById("user-pill");
  var current = "home";
  var lessonCourse = "web";
  var lessonIndex = { web: 0, py: 0 };
  var selectedStudent = null;
  var workDirty = false;
  var workEditor = null;
  var monacoEditor = null;
  var monacoPromise = null;
  var lessonChoice = {};

  var NAV = [
    ["共通", [["login", "はじめに"]]],
    ["生徒", [["home", "ホーム"], ["course", "コース詳細"], ["lesson", "レッスン"],
      ["quiz", "確認問題"], ["typing", "タイピング"], ["works", "マイ作品"], ["tasks", "課題"]]],
    ["先生", [["teacher", "クラス進捗"], ["assign", "課題配信"], ["detail", "生徒詳細"]]],
    ["管理", [["admin", "学校管理"]]]
  ];

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function head(t, s) { return "<h1>" + esc(t) + '</h1><p class="lead">' + esc(s) + "</p>"; }
  function bar(p) {
    return '<div class="bar" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100">' +
      '<i style="width:' + p + '%"></i></div>';
  }
  function guide(t) {
    return '<div class="guide"><div class="face">ナビ</div><div class="bubble"><small>ナビ</small>' + esc(t) + "</div></div>";
  }
  function setPill(text, kind) {
    userPill.textContent = text;
    userPill.className = "pill pill-status" + (kind ? " " + kind : "");
    userPill.title = "現在の状態です";
  }

  var LESSONS = window.GAKUCODE_LESSONS;
  function curLesson() { return LESSONS[lessonCourse][lessonIndex[lessonCourse]]; }
  function doneCount(course) { return LESSONS[course].filter(function (l) { return window.GakuCodeDB.isDone(l.id); }).length; }
  function nextIndex(course) {
    for (var i = 0; i < LESSONS[course].length; i++) {
      if (!window.GakuCodeDB.isDone(LESSONS[course][i].id)) return i;
    }
    return -1;
  }
  var SCREENS = {
    login: function () {
      return head("GakuBoardから開いてください", "GakuCodeは、GakuBoardのメニューから開くとそのまま学習を始められます。") +
        '<div class="card" style="max-width:460px">' +
        '<p style="line-height:1.9">GakuBoardにログインして、メニューの「GakuCode」を開いてください。' +
        '契約が有効な学校・クラスであれば、追加のログインは必要ありません。</p>' +
        '<p class="actions"><a class="btn" href="https://gakuboard.f5.si/" style="text-decoration:none;width:100%;text-align:center">GakuBoardを開く</a></p>' +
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
        return l ? "次はレッスン" + l.num + "「" + esc(l.title) + "」" : "全レッスンクリア済み（復習できます）";
      }
      return head("こんにちは", "続きからすぐ再開できます。今日も少しずつ進めましょう。") +
        '<div class="cards">' +
        '<div class="card"><h3>Webコース</h3><p>HTML / CSS / JavaScript<br>' + nextLesson("web") + "</p>" + bar(webPct) +
        "<p>進捗 " + webPct + "%（" + webDone + "/" + LESSONS.web.length + '）</p><br><button class="btn" data-go="lesson" data-course="web">' + (webDone >= LESSONS.web.length ? "復習する" : webDone ? "続きから" : "はじめる") + "</button></div>" +
        '<div class="card"><h3>Pythonコース</h3><p>基礎からデータ分析まで<br>' + nextLesson("py") + "</p>" + bar(pyPct) +
        "<p>進捗 " + pyPct + "%（" + pyDone + "/" + LESSONS.py.length + '）</p><br><button class="btn2" data-go="lesson" data-course="py">' + (pyDone >= LESSONS.py.length ? "復習する" : pyDone ? "続きから" : "はじめる") + "</button></div>" +
        '<div class="card"><h3>タイピング</h3><p>60秒の練習で<br>正確さと速さを測ります</p><br><button class="btn2" data-go="typing">練習する</button></div>' +
        '<div class="card"><h3>マイ作品</h3><p>作ったページやプログラム<br>保存して見返せます</p><br><button class="btn2" data-go="works">作品を見る</button></div></div>';
    },
    course: function () {
      function list(course, name) {
        var nextIdx = -1;
        LESSONS[course].forEach(function (l, i) {
          if (nextIdx === -1 && !window.GakuCodeDB.isDone(l.id)) nextIdx = i;
        });
        var html = "<h3 style='margin:22px 0 10px'>" + esc(name) + "（全" + LESSONS[course].length +
          "レッスン・クリア " + doneCount(course) + "）</h3>";
        var chapters = [];
        LESSONS[course].forEach(function (l, i) {
          var ch = chapters.filter(function (c) { return c.name === l.chapter; })[0];
          if (!ch) { ch = { name: l.chapter, items: [] }; chapters.push(ch); }
          ch.items.push({ lesson: l, index: i });
        });
        chapters.forEach(function (ch) {
          var doneInChapter = ch.items.filter(function (x) { return window.GakuCodeDB.isDone(x.lesson.id); }).length;
          var hasNext = ch.items.some(function (x) { return x.index === nextIdx; });
          html += '<details class="chapter"' + (hasNext ? " open" : "") + ">" +
            "<summary><span>" + esc(ch.name) + '</span><span class="tag' +
            (doneInChapter === ch.items.length ? " ok" : "") + '">クリア ' + doneInChapter + "/" + ch.items.length + "</span></summary>" +
            ch.items.map(function (x) {
              var l = x.lesson, done = window.GakuCodeDB.isDone(l.id), isNext = x.index === nextIdx;
              return '<div class="row lesson-row' + (isNext ? " next-lesson" : "") + '" data-search="' +
                esc((name + " " + l.chapter + " " + l.num + " " + l.title).toLowerCase()) + '">' +
                "<span>" + l.num + ". " + esc(l.title) + (isNext ? ' <span class="tag next-tag">次にやるレッスン</span>' : "") + "</span>" +
                '<span><span class="tag' + (done ? " ok" : "") + '">' + (done ? "クリア" : "これから") + "</span> " +
                '<button class="btn2 open-lesson" data-course="' + course + '" data-index="' + x.index + '">' +
                (isNext ? "はじめる" : "開く") + "</button></span></div>";
            }).join("") + "</details>";
        });
        return html;
      }
      return head("コース詳細", "章を開いてレッスンを選んでください。「次にやるレッスン」から進めるのがおすすめです。") +
        '<label class="search-label">レッスンを検索<input class="input" id="lesson-search" type="search" ' +
        'placeholder="例：見出し、for、グラフ" autocomplete="off"></label>' +
        '<p class="note" id="lesson-search-msg" aria-live="polite"></p>' +
        list("web", "Webコース HTML/CSS/JavaScript") + list("py", "Pythonコース");
    },
    lesson: function () {
      var L = curLesson();
      var done = window.GakuCodeDB.isDone(L.id);
      return head((lessonCourse === "web" ? "Web" : "Python") + " レッスン" + L.num + "「" + L.title + "」", L.chapter + "／" + L.mission) +
        '<div class="steps"><span class="step-chip">1 説明</span><span class="step-chip now">2 例を実行</span>' +
        '<span class="step-chip">3 やってみよう</span><span class="step-chip">4 チェック</span></div>' +
        guide(L.guide) +
        (L.steps ? '<div class="card"><h3>手順</h3><ol style="margin:0;padding-left:22px;line-height:1.9">' + L.steps.map(function (st) { return "<li>" + esc(st) + "</li>"; }).join("") + "</ol></div>" : "") +
        '<div class="chips">' + L.chips.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") +
        (L.curriculum ? '<span class="chip" style="background:#e6f0ff">学習指導要領：' + esc(L.curriculum) + "</span>" : "") + "</div>" +
        (L.fun ? '<div class="card choice-card"><h3>選んで挑戦</h3>' +
          (L.choice ? '<div class="choice-buttons">' + L.choice.map(function (c, i) {
            var key = String.fromCharCode(65 + i);
            var selected = lessonChoice[L.id] === key;
            return '<button class="btn2 choice-btn' + (selected ? " selected" : "") + '" data-choice="' + key +
              '" aria-pressed="' + selected + '">' + esc(c) + "</button>";
          }).join("") + '</div><p class="note" id="choice-msg">' +
            (lessonChoice[L.id] ? lessonChoice[L.id] + " を選んでいます。いつでも選び直せます。" : "どちらから始めるか選んでください。") + "</p>" : "") +
          "<p>" + esc(L.fun) + "</p></div>" : "") +
        '<div class="panes"><div class="pane"><div class="pane-head"><span>' + esc(L.file) + '</span><span>コード（書き換えられます）</span></div>' +
        '<textarea class="code" id="code" spellcheck="false">' + esc(L.code) + "</textarea></div>" +
        '<div class="pane"><div class="pane-head"><span>' + (lessonCourse === "web" ? "プレビュー" : "出力") + '</span><span>実行結果</span></div>' +
        (lessonCourse === "web"
          ? '<iframe class="preview" id="preview" title="プレビュー" sandbox="allow-scripts" srcdoc="&lt;p style=&quot;font-family:sans-serif;padding:24px;font-size:17px;line-height:1.8;color:#3f4f61&quot;&gt;「実行する」を押すと、ここに表示されます。&lt;/p&gt;"></iframe>'
          : '<div class="output" id="output">「実行する」を押すと、ここに結果が出ます。</div>') +
        "</div></div>" +
        '<div class="actions"><button class="btn" id="run">実行する</button>' +
        '<button class="btn2" id="check">できたかチェック</button>' +
        '<button class="btn2" id="hint">ヒント</button>' +
        '<button class="btn2" id="save-work">作品として保存</button>' +
        '<button class="btn2" id="prev-lesson"' + (lessonIndex[lessonCourse] === 0 ? " disabled" : "") + ">前のレッスン</button>" +
        '<button class="btn2" id="next-lesson"' + (lessonIndex[lessonCourse] >= LESSONS[lessonCourse].length - 1 ? " disabled" : "") + ">次のレッスン</button>" +
        '<button class="btn2" id="switch-course">' + (lessonCourse === "web" ? "Pythonコースへ" : "Webコースへ") + "</button></div>" +
        '<p class="msg' + (done ? " ok" : "") + '" id="msg">' + (done ? "このレッスンはクリア済みです。" : "") + "</p>";
    },
    quiz: function () {
      var L = curLesson();
      var q = L.quiz || { q: "確認問題", options: ["A", "B", "C"], answerIndex: 0 };
      var letters = ["A", "B", "C", "D"];
      return head("確認問題", (lessonCourse === "web" ? "Web" : "Python") + " レッスン" + L.num + "「" + L.title + "」の確認です。任意クイズで、成績の中心にはしません。") +
        guide("1問だけ確認しましょう。") +
        '<div class="card"><h3>' + esc(q.q) + "</h3><p>" +
        q.options.map(function (o, i) {
          return '<button class="btn2 quiz-opt" data-index="' + i + '" style="width:100%;text-align:left;margin-bottom:8px">' + letters[i] + ". " + esc(o) + "</button>";
        }).join("") +
        '</p><p class="msg" id="msg"></p></div>';
    },
    typing: function () {
      return head("タイピング練習", "60秒間で、表示された英文を正確に入力する練習です。右下の「キーボード」ボタンで指の置き方も見られます。") +
        '<div class="card">' +
        '<div class="typing-stats">' +
        '<div class="stat">残り時間<b id="t-time">60</b></div>' +
        '<div class="stat">入力文字数<b id="t-count">0</b></div>' +
        '<div class="stat">正確さ<b id="t-acc">-%</b></div>' +
        '<div class="stat">速さ（文字/分）<b id="t-speed">0</b></div>' +
        "</div>" +
        '<p class="typing-example-label">お題の例（スタートすると新しいお題が出ます）</p>' +
        '<p class="typing-target" id="typing-target">the quick brown fox jumps over the lazy dog</p>' +
        '<input class="input typing-input" id="typing-input" placeholder="スタートを押すと入力できます" autocomplete="off" disabled>' +
        '<p class="actions"><button class="btn" id="typing-start">スタート（60秒）</button>' +
        '<button class="btn2" id="typing-restart" style="display:none">やり直す</button></p>' +
        '<p class="msg" id="msg"></p><div id="t-result"></div></div>';
    },
    works: function () {
      if (workEditor) return workEditorHtml();
      return head("マイ作品", "自由に作品を作れます。新しい作品を作るか、保存した作品を開いて編集してください。レッスン画面の「作品として保存」で追加した作品も開けます。") +
        '<div class="cards" style="margin-bottom:16px">' +
        '<div class="card"><h3>Web作品を新規作成</h3><p>index.html / style.css / script.js の3ファイルで作ります。プレビューで確認できます。</p>' +
        '<p class="actions"><button class="btn" id="new-web-work">Web作品を作る</button></p></div>' +
        '<div class="card"><h3>Python作品を新規作成</h3><p>main.py の1ファイルで作ります。実行して出力を確認できます。</p>' +
        '<p class="actions"><button class="btn" id="new-py-work">Python作品を作る</button></p></div></div>' +
        '<h3 style="margin:8px 0 12px">保存した作品</h3>' +
        '<div id="works-list"><p class="lead">読み込んでいます…</p></div>';
    },
    tasks: function () {
      return head("課題", "先生から配信された課題を確認して、提出できます。") +
        '<div id="task-list"><p class="lead">読み込んでいます…</p></div>';
    },
    teacher: function () {
      return head("クラス進捗一覧", "誰がどこまで進んだか、止まっている生徒が分かります。") +
        '<div id="teacher-list"><p class="lead">読み込んでいます…</p></div>';
    },
    assign: function () {
      var sessA = window.GakuCodeAuth.getSession();
      var classIds = (sessA && sessA.claims && sessA.claims.classIds) || [];
      var classField = classIds.length
        ? '<label>クラス<select class="input" id="assign-class">' +
          classIds.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + "</option>"; }).join("") + "</select></label>"
        : '<label>クラスID<input class="input" id="assign-class" placeholder="例: class-1a"></label>';
      return head("課題を配信", "クラス・レッスン範囲・期限を指定します。") +
        '<div class="card" style="max-width:560px">' + classField +
        '<label>課題名<input class="input" id="assign-title" placeholder="例: Webコース レッスン3〜4"></label>' +
        '<label>コース<select class="input" id="assign-course"><option value="web">Web</option><option value="python">Python</option></select></label>' +
        '<label>レッスン範囲<input class="input" id="assign-from" type="number" min="1" max="100" placeholder="開始"> ' +
        '<input class="input" id="assign-to" type="number" min="1" max="100" placeholder="終了"></label>' +
        '<label>期限<input class="input" id="assign-due" type="date"></label>' +
        '<button class="btn" id="assign-btn">配信する</button><p class="msg" id="msg"></p></div>' +
        '<h3 style="margin:20px 0 8px">配信済みの課題</h3><div id="assign-list"><p class="lead">読み込んでいます…</p></div>';
    },
    detail: function () {
      if (selectedStudent) {
        return head("生徒詳細", esc(selectedStudent.label) + " の学習記録です。") +
          '<p class="actions"><button class="btn2" id="detail-back">クラス進捗へ戻る</button></p>' +
          '<div class="cards"><div class="card"><h3>進捗</h3><p>Web ' + selectedStudent.web + "/" + LESSONS.web.length +
          "／Python " + selectedStudent.python + "/" + LESSONS.py.length + "</p>" +
          bar(Math.round((selectedStudent.web + selectedStudent.python) / (LESSONS.web.length + LESSONS.py.length) * 100)) +
          "<p>最終学習 " + esc(selectedStudent.last || "-") + "</p></div>" +
          '<div class="card"><h3>タイピング直近</h3><div id="detail-typing"><p>読み込んでいます…</p></div></div></div>';
      }
      var webDone = doneCount("web"), pyDone = doneCount("py");
      var pct = Math.round((webDone + pyDone) / (LESSONS.web.length + LESSONS.py.length) * 100);
      return head("学習記録", "自分のレッスン履歴、作品、タイピングの推移を見られます。先生は「クラス進捗」から生徒を選ぶと個別の記録が見られます。") +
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
          return '<div class="row"><span>' + esc(r[0]) + "</span><small>" + esc(r[1]) + "</small></div>";
        }).join("");
    }
  };

  function navGroups() {
    var sess = window.GakuCodeAuth.getSession();
    var role = sess && sess.claims && sess.claims.role;
    var student = NAV[1];
    if (window.GakuCodeAuth.demoForced || (sess && sess.demo)) {

      return [NAV[0], student,
        ["先生・管理（デモ）", NAV[2][1].concat(NAV[3][1])]];
    }
    if (!sess) return [NAV[0]];
    if (role === "teacher") return [NAV[0], student, NAV[2]];
    if (role === "school_admin" || role === "admin" || role === "super_admin") return NAV;
    return [NAV[0], student];
  }
  function renderNav() {
    var groups = navGroups();
    var visible = {};
    groups.forEach(function (g) { g[1].forEach(function (item) { visible[item[0]] = true; }); });
    if (!visible[current]) current = visible.login && !window.GakuCodeAuth.getSession() && !window.GakuCodeAuth.demoForced ? "login" : "home";
    var sessN = window.GakuCodeAuth.getSession();
    sidebar.innerHTML = groups.map(function (g) {
      return '<div class="nav-group">' + esc(g[0]) + "</div>" + g[1].map(function (item) {
        return '<button class="nav-btn' + (current === item[0] ? " on" : "") + '" data-screen="' + item[0] + '"' +
          (current === item[0] ? ' aria-current="page"' : "") + ">" + esc(item[1]) + "</button>";
      }).join("");
    }).join("") +
      (sessN || window.GakuCodeAuth.demoForced
        ? '<div class="nav-group">アカウント</div><button class="nav-btn" id="logout-btn">' +
          (window.GakuCodeAuth.demoForced ? "デモを終了" : "ログアウト") + "</button>"
        : "");
    sidebar.querySelectorAll(".nav-btn[data-screen]").forEach(function (b) {
      b.onclick = function () {
        if (workEditor && workDirty && !confirm("未保存の変更があります。画面を移動しますか？")) return;
        workEditor = null; workDirty = false;
        current = b.dataset.screen; render();
      };
    });
    var logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.onclick = function () {
        if (window.GakuCodeAuth.demoForced) { location.href = "../"; return; }
        if (!confirm("ログアウトしますか？共有端末では、終わったらログアウトしてください。")) return;
        window.GakuCodeAuth.signOut().then(function () {
          selectedStudent = null; workEditor = null; current = "login";
          setPill("状態：未ログイン", "is-before");
          render();
        });
      };
    }
  }

  function setMsg(text, ok) {
    var m = document.getElementById("msg");
    if (m) { m.setAttribute("aria-live", "polite"); m.textContent = text; m.className = "msg" + (ok ? " ok" : ""); }
  }

  var pyodidePromise = null;
  var pyRunning = false;
  function runPython(code) {
    if (/\binput\s*\(/.test(code)) {
      var out0 = document.getElementById("output");
      if (out0) out0.textContent = "この画面では input() による入力は使えません。変数に値を入れて実行してください。";
      return Promise.resolve("");
    }
    if (pyRunning) return Promise.resolve("");
    pyRunning = true;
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
    var loaded = false;
    return pyodidePromise.then(function (py) {
      loaded = true;
      var lines = [];
      py.setStdout({ batched: function (t) { lines.push(t); } });
      return py.runPythonAsync(code).then(function () {
        pyRunning = false;
        out.textContent = lines.join("\n") || "（出力なし）";
        return out.textContent;
      });
    }).catch(function (e) {
      pyRunning = false;
      if (!loaded) {
        out.textContent = "Pythonを読み込めませんでした。ネットワーク接続を確認してください。";
        return "";
      }
      var text = String(e && e.message ? e.message : e);
      var lineMatch = text.match(/line (\d+)/);
      var hints = {
        NameError: "名前の書き間違い、または定義していない変数を使っている可能性があります。",
        SyntaxError: "括弧や引用符の閉じ忘れ、コロン（:）の付け忘れを確認してください。",
        IndentationError: "字下げ（行頭の空白）のそろえ方を確認してください。",
        TypeError: "数字と文字など、種類の違うものを計算していないか確認してください。",
        ZeroDivisionError: "0で割っています。割る数が0にならないようにしてください。",
        IndexError: "リストの範囲の外を指定しています。番号を確認してください。"
      };
      var hint = "";
      Object.keys(hints).forEach(function (k) { if (text.indexOf(k) !== -1) hint = hints[k]; });
      out.textContent = "エラーが発生しました。" +
        (lineMatch ? "\n" + lineMatch[1] + "行目付近を確認してください。" : "") +
        (hint ? "\n対処のヒント: " + hint : "") +
        "\n\n詳しい内容:\n" + text;
      setMsg("エラーが発生しました。出力欄の説明を確認してください。", false);
      return "";
    });
  }

  var WORK_TEMPLATES = {
    web: {
      "index.html": "<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"utf-8\">\n<title>わたしの作品</title>\n</head>\n<body>\n<h1>わたしの作品</h1>\n<p>ここに文章を書きます。</p>\n<button id=\"btn\">押してください</button>\n<p id=\"msg\"></p>\n</body>\n</html>\n",
      "style.css": "body {\n  font-family: sans-serif;\n  padding: 24px;\n  background: #f6f8fb;\n}\nh1 { color: #2563eb; }\nbutton {\n  padding: 10px 20px;\n  font-size: 16px;\n  border-radius: 10px;\n}\n",
      "script.js": "document.getElementById(\"btn\").onclick = function () {\n  document.getElementById(\"msg\").textContent = \"押されました。\";\n};\n"
    },
    python: {
      "main.py": "# 自由にプログラムを書いてください\nprint(\"こんにちは\")\n"
    }
  };
  var WORK_SNIPPETS = {
    "index.html": [
      ["HTMLの骨組み", "<!DOCTYPE html>\n<html lang=\"ja\">\n<head>\n<meta charset=\"utf-8\">\n<title>タイトル</title>\n</head>\n<body>\n\n</body>\n</html>\n"],
      ["見出し", "<h2>見出し</h2>\n"],
      ["段落", "<p>文章を書きます。</p>\n"],
      ["ボタン", "<button id=\"btn\">押してください</button>\n"],
      ["リンク", "<a href=\"https://example.com\">リンク</a>\n"],
      ["リスト", "<ul>\n  <li>項目1</li>\n  <li>項目2</li>\n</ul>\n"]
    ],
    "style.css": [
      ["中央寄せ", ".center {\n  text-align: center;\n}\n"],
      ["ボタンの装飾", "button {\n  background: #2563eb;\n  color: #ffffff;\n  border: 0;\n  border-radius: 10px;\n  padding: 10px 20px;\n}\n"],
      ["カード", ".card {\n  background: #ffffff;\n  border: 1px solid #dbe3ec;\n  border-radius: 14px;\n  padding: 18px;\n}\n"]
    ],
    "script.js": [
      ["ボタンのクリック", "document.getElementById(\"btn\").onclick = function () {\n  document.getElementById(\"msg\").textContent = \"押されました。\";\n};\n"],
      ["console.log", "console.log(\"確認\");\n"],
      ["for文", "for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n"],
      ["if文", "if (true) {\n  console.log(\"条件が成り立ちました。\");\n} else {\n  console.log(\"条件が成り立ちませんでした。\");\n}\n"]
    ],
    "main.py": [
      ["print", "print(\"こんにちは\")\n"],
      ["for文", "for i in range(5):\n    print(i)\n"],
      ["if文", "x = 10\nif x >= 10:\n    print(\"10以上です\")\nelse:\n    print(\"10未満です\")\n"],
      ["関数", "def greet(name):\n    return \"こんにちは、\" + name + \"さん\"\n\nprint(greet(\"太郎\"))\n"],
      ["リスト", "items = [\"りんご\", \"みかん\", \"ぶどう\"]\nfor item in items:\n    print(item)\n"]
    ]
  };
  function workLanguage(name) {
    if (/\.html$/.test(name)) return "html";
    if (/\.css$/.test(name)) return "css";
    if (/\.js$/.test(name)) return "javascript";
    return "python";
  }
  function parseWorkFiles(w) {
    var code = (w && w.code) || "";
    try {
      var parsed = JSON.parse(code);
      if (parsed && parsed.format === "gakucode-files-v1" && parsed.files) return parsed.files;
    } catch (e) {  }
    if (w && w.course === "python") return { "main.py": code };
    return { "index.html": code, "style.css": "", "script.js": "" };
  }
  function openWorkEditor(w) {
    var files = parseWorkFiles(w);
    workEditor = {
      id: w.id || null, title: w.title || "", course: w.course || "web",
      lessonId: w.lessonId || "", files: files, active: Object.keys(files)[0]
    };
    workDirty = false;
    current = "works"; render();
  }
  function newWorkEditor(course) {
    var files = {};
    Object.keys(WORK_TEMPLATES[course]).forEach(function (k) { files[k] = WORK_TEMPLATES[course][k]; });
    workEditor = {
      id: null, title: course === "python" ? "新しいPython作品" : "新しいWeb作品",
      course: course, lessonId: "", files: files, active: Object.keys(files)[0]
    };
    workDirty = false;
    current = "works"; render();
  }
  function workEditorHtml() {
    var w = workEditor;
    var tabs = Object.keys(w.files).map(function (name) {
      return '<button class="work-tab' + (name === w.active ? " on" : "") + '" data-file="' + esc(name) + '">' + esc(name) + "</button>";
    }).join("");
    var snippets = (WORK_SNIPPETS[w.active] || []).map(function (s, i) {
      return '<button class="btn2 snippet-btn" data-snippet="' + i + '">' + esc(s[0]) + "</button>";
    }).join("");
    var qa = [
      ["作品はどうやって保存しますか？", "タイトルを入力して「保存する」を押してください。保存した作品は「マイ作品」の一覧から開いて、編集して再保存できます。"],
      ["プレビューや実行はどうしますか？", "Web作品は「プレビューする」、Python作品は「実行する」を押してください。保存しなくても確認できます。"],
      ["エラーが出たらどうしますか？", "エラーの説明に表示される行番号の近くを確認してください。括弧や引用符の閉じ忘れ、名前の書き間違いがよくある原因です。"],
      ["ファイルの役割を教えてください。", "index.htmlはページの内容、style.cssは見た目、script.jsは動きを担当します。Python作品はmain.pyにプログラムを書きます。"],
      ["タブを切り替えると書いた内容は消えますか？", "消えません。タブを切り替えても内容は保持されます。ただし、保存するまでは記録されませんので、終わるときは保存してください。"],
      ["入力補助はありますか？", "入力中に候補が表示されます。括弧や引用符は自動で閉じます。よく使う書き方は、スニペットのボタンから挿入できます。"]
    ].map(function (item) {
      return "<details><summary>" + item[0] + "</summary><p>" + item[1] + "</p></details>";
    }).join("");
    return head("作品を編集", "自由に書いて、実行やプレビューで確認して、保存できます。") +
      '<div class="card">' +
      '<label style="font-weight:800">タイトル<input class="input" id="work-title" value="' + esc(w.title) + '" placeholder="作品のタイトルを入力してください"></label>' +
      '<div class="work-tabs">' + tabs + "</div>" +
      '<div class="snippet-row"><span>スニペットを挿入：</span>' + snippets + "</div>" +
      '<div id="monaco-box" class="monaco-box"></div>' +
      '<textarea class="code" id="work-fallback" spellcheck="false" style="display:none">' + esc(w.files[w.active]) + "</textarea>" +
      '<p class="note" id="editor-note">エディタを読み込んでいます…</p>' +
      '<div class="actions"><button class="btn" id="work-run">' + (w.course === "python" ? "実行する" : "プレビューする") + "</button>" +
      '<button class="btn" id="work-save">保存する</button>' +
      (w.id ? '<button class="btn2" id="work-delete">この作品を削除</button>' : "") +
      '<button class="btn2" id="work-back">一覧へ戻る</button></div>' +
      '<p class="msg" id="msg"></p></div>' +
      '<div class="panes" style="margin-top:14px"><div class="pane"><div class="pane-head"><span>' +
      (w.course === "python" ? "出力" : "プレビュー") + '</span><span>実行結果</span></div>' +
      (w.course === "python"
        ? '<div class="output" id="output">「実行する」を押すと、ここに結果が出ます。</div>'
        : '<iframe class="preview" id="work-preview" title="作品プレビュー" sandbox="allow-scripts"></iframe>') +
      '</div><div class="pane qa-panel"><div class="pane-head"><span>Q&amp;A</span><span>よくある質問</span></div>' +
      '<div class="qa-body">' + qa + "</div></div></div>";
  }
  function syncEditorToFiles() {
    if (!workEditor) return;
    if (monacoEditor) workEditor.files[workEditor.active] = monacoEditor.getValue();
    else {
      var fb = document.getElementById("work-fallback");
      if (fb && fb.style.display !== "none") workEditor.files[workEditor.active] = fb.value;
    }
  }
  function loadMonaco() {
    if (window.monaco) return Promise.resolve(window.monaco);
    if (monacoPromise) return monacoPromise;
    monacoPromise = new Promise(function (resolve, reject) {
      var timer = setTimeout(function () { reject(new Error("timeout")); }, 10000);
      window.MonacoEnvironment = {
        getWorkerUrl: function () {
          return "data:text/javascript;charset=utf-8," + encodeURIComponent(
            "self.MonacoEnvironment={baseUrl:'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/'};" +
            "importScripts('https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/base/worker/workerMain.js');");
        }
      };
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/loader.js";
      s.onload = function () {
        window.require.config({ paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs" } });
        window.require(["vs/editor/editor.main"], function () {
          clearTimeout(timer); resolve(window.monaco);
        }, function (e) { clearTimeout(timer); reject(e); });
      };
      s.onerror = function () { clearTimeout(timer); reject(new Error("load failed")); };
      document.head.appendChild(s);
    });
    return monacoPromise;
  }
  function setupWorkEditor() {
    if (!workEditor) return;
    var box = document.getElementById("monaco-box");
    var fb = document.getElementById("work-fallback");
    var note = document.getElementById("editor-note");
    loadMonaco().then(function (monaco) {
      if (!workEditor || !document.getElementById("monaco-box")) return;
      monacoEditor = monaco.editor.create(box, {
        value: workEditor.files[workEditor.active],
        language: workLanguage(workEditor.active),
        theme: "vs",
        fontSize: 16, lineHeight: 26, tabSize: 2,
        minimap: { enabled: false },
        wordWrap: "on", automaticLayout: true, scrollBeyondLastLine: false,
        quickSuggestions: true, suggestOnTriggerCharacters: true,
        autoClosingBrackets: "always", autoClosingQuotes: "always",
        formatOnType: true, snippetSuggestions: "inline"
      });
      monacoEditor.onDidChangeModelContent(function () { workDirty = true; });
      if (note) note.textContent = "入力中に候補が表示されます。括弧や引用符は自動で閉じます。";
    }).catch(function () {
      if (box) box.style.display = "none";
      if (fb) fb.style.display = "block";
      if (note) note.textContent = "高機能エディタを読み込めなかったため、通常の入力欄で編集できます。";
    });
    main.querySelectorAll(".work-tab").forEach(function (b) {
      b.onclick = function () {
        syncEditorToFiles();
        workEditor.active = b.dataset.file;
        render();
      };
    });
    main.querySelectorAll(".snippet-btn").forEach(function (b) {
      b.onclick = function () {
        var text = WORK_SNIPPETS[workEditor.active][Number(b.dataset.snippet)][1];
        if (monacoEditor) {
          var sel = monacoEditor.getSelection();
          monacoEditor.executeEdits("snippet", [{ range: sel, text: text, forceMoveMarkers: true }]);
          monacoEditor.focus();
        } else if (fb) {
          var pos = fb.selectionStart || fb.value.length;
          fb.value = fb.value.slice(0, pos) + text + fb.value.slice(pos);
          fb.focus();
        }
        setMsg("スニペットを挿入しました。内容を書き換えて使ってください。", true);
      };
    });
    var runBtn = document.getElementById("work-run");
    if (runBtn) runBtn.onclick = runWorkPreview;
    var saveBtn = document.getElementById("work-save");
    if (saveBtn) saveBtn.onclick = saveCurrentWork;
    var delBtn = document.getElementById("work-delete");
    if (delBtn) delBtn.onclick = function () {
      if (!confirm("この作品を削除しますか？")) return;
      window.GakuCodeDB.deleteWork(workEditor.id).then(function () {
        workEditor = null; render();
      }).catch(function () { setMsg("削除に失敗しました。通信を確認してください。", false); });
    };
    var backBtn = document.getElementById("work-back");
    if (backBtn) backBtn.onclick = function () {
      if (workDirty && !confirm("未保存の変更があります。一覧へ戻りますか？")) return;
      workEditor = null; workDirty = false; render();
    };
    var titleInput = document.getElementById("work-title");
    if (titleInput) titleInput.oninput = function () { workDirty = true; };
    if (fb) fb.oninput = function () { workDirty = true; };
  }
  function runWorkPreview() {
    syncEditorToFiles();
    var w = workEditor;
    if (w.course === "python") {
      runPython(w.files["main.py"] || "").then(function () {});
      return;
    }
    var html = w.files["index.html"] || "";
    var style = "<style>\n" + (w.files["style.css"] || "") + "\n</style>";
    var script = "<script>window.onerror=function(m,s,l){parent.postMessage({gakucodeWorkError:String(m),line:l},'*');};<\/script>" +
      "<script>\n" + (w.files["script.js"] || "") + "\n<\/script>";
    var doc;
    if (/<\/head>/i.test(html)) doc = html.replace(/<\/head>/i, style + "</head>");
    else doc = "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'>" + style + "</head><body>" + html + "</body></html>";
    if (/<\/body>/i.test(doc)) doc = doc.replace(/<\/body>/i, script + "</body>");
    else doc += script;
    document.getElementById("work-preview").srcdoc = doc;
    setMsg("プレビューを表示しました。ボタンを押すなどして、動きを確認してください。", true);
  }
  function saveCurrentWork() {
    syncEditorToFiles();
    var w = workEditor;
    var title = document.getElementById("work-title").value.trim();
    if (!title) { setMsg("タイトルを入力してください。", false); return; }
    w.title = title;
    var code = w.course === "python"
      ? (w.files["main.py"] || "")
      : JSON.stringify({ format: "gakucode-files-v1", files: w.files });
    var saveBtn2 = document.getElementById("work-save");
    if (saveBtn2) saveBtn2.disabled = true;
    window.GakuCodeDB.saveWork({
      id: w.id, title: title, course: w.course, lessonId: w.lessonId, code: code
    }).then(function (record) {
      if (saveBtn2) saveBtn2.disabled = false;
      workDirty = false;
      w.id = record.id;
      setMsg("作品を保存しました。マイ作品の一覧から開いて編集できます。", true);
    }).catch(function () {
      if (saveBtn2) saveBtn2.disabled = false;
      setMsg("保存に失敗しました。ログイン状態と通信を確認してください。", false);
    });
  }
  window.addEventListener("message", function (e) {
    if (e.data && e.data.gakucodeLessonError && current === "lesson") {
      setMsg("JavaScriptでエラーが発生しました。内容: " + e.data.gakucodeLessonError, false);
    }
    if (e.data && e.data.gakucodeWorkError && workEditor) {
      setMsg("JavaScriptでエラーが発生しました。" +
        (e.data.line ? "script.js の " + e.data.line + " 行目付近を確認してください。" : "") +
        "内容: " + e.data.gakucodeWorkError, false);
    }
  });

  function loadWorks() {
    var el = document.getElementById("works-list");
    if (!el || workEditor) return;
    window.GakuCodeDB.listWorks().then(function (works) {
      if (!works.length) {
        el.innerHTML = '<div class="card"><p>まだ作品がありません。上の「Web作品を作る」または「Python作品を作る」から、自由に作れます。</p></div>';
        return;
      }
      el.innerHTML = '<div class="cards">' + works.map(function (w) {
        return '<div class="card"><h3>' + esc(w.title) + "</h3><p>" +
          (w.course === "python" ? "Python" : "Web") + "／" + esc(String(w.updatedAt || "").slice(0, 10)) +
          '</p><p class="actions"><button class="btn2 work-open" data-id="' + esc(w.id) + '">開いて編集</button>' +
          '<button class="btn2 work-delete" data-id="' + esc(w.id) + '">削除</button></p></div>';
      }).join("") + "</div>";
      el.querySelectorAll(".work-open").forEach(function (b) {
        b.onclick = function () {
          var w = works.filter(function (x) { return x.id === b.dataset.id; })[0];
          if (w) openWorkEditor(w);
        };
      });
      el.querySelectorAll(".work-delete").forEach(function (b) {
        b.onclick = function () {
          if (!confirm("この作品を削除しますか？")) return;
          window.GakuCodeDB.deleteWork(b.dataset.id).then(loadWorks).catch(function () {
            el.insertAdjacentHTML("afterbegin", '<p class="msg">削除に失敗しました。通信を確認してください。</p>');
          });
        };
      });
    }).catch(function () {
      el.innerHTML = '<div class="card"><p>作品を読み込めませんでした。ログイン状態を確認してください。</p></div>';
    });
  }

  function loadTeacher() {
    var el = document.getElementById("teacher-list");
    if (!el) return;
    Promise.all([window.GakuCodeDB.listSchoolProgress(), window.GakuCodeDB.listSchoolProfiles()])
    .then(function (pair) {
      var rows = pair[0], profiles = pair[1] || [];
      var profByUid = {};
      profiles.forEach(function (pr) { profByUid[pr.uid] = pr; });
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
      el.innerHTML = "<table><tr><th>生徒</th><th>クラス</th><th class='num'>Web</th><th class='num'>Python</th><th>最終学習</th><th></th></tr>" +
        Object.keys(byUid).map(function (u) {
          var a = byUid[u];
          var pr = profByUid[u] || {};
          var name = (pr.displayName && pr.displayName.indexOf("enc:") !== 0)
            ? pr.displayName : "生徒（" + u.slice(-6) + "）";
          var cls = (pr.classIds && pr.classIds.join("、")) || "-";
          a.label = name; a.uid = u; a.lastDate = a.last.slice(0, 10);
          return "<tr><td>" + esc(name) + "</td><td>" + esc(cls) + "</td><td class='num'>" + a.web + "/" + LESSONS.web.length +
            "</td><td class='num'>" + a.python + "/" + LESSONS.py.length + "</td><td>" +
            esc(a.lastDate) + '</td><td><button class="btn2 student-detail" data-uid="' + esc(u) + '">詳細</button></td></tr>';
        }).join("") + "</table>" +
        '<p class="note">氏名が表示されない場合は、表示名の連携が未投入のため識別子の末尾で表示しています。</p>';
      el.querySelectorAll(".student-detail").forEach(function (b) {
        b.onclick = function () {
          var a = byUid[b.dataset.uid];
          selectedStudent = { uid: a.uid, label: a.label, web: a.web, python: a.python, last: a.lastDate };
          current = "detail"; render();
        };
      });
    }).catch(function () {
      el.innerHTML = '<div class="card"><p>進捗を読み込めませんでした。先生権限と通信を確認してください。</p></div>';
    });
  }

  function loadAssignments() {
    var el = document.getElementById("assign-list");
    if (!el) return;
    window.GakuCodeDB.listAssignments().then(function (rows) {
      el.innerHTML = rows.length ? rows.map(function (a) {
        return '<div class="row"><span>' + esc(a.title || "(無題)") + "（" + esc(a.classId || "-") + "）</span>" +
          "<span><small>期限 " + esc(a.dueDate || "-") + '</small> ' +
          '<button class="btn2 assign-subs" data-id="' + esc(a.id) + '">提出を見る</button></span></div>' +
          '<div id="subs-' + esc(a.id) + '"></div>';
      }).join("") : '<p class="lead">配信済みの課題はありません。</p>';
      el.querySelectorAll(".assign-subs").forEach(function (b) {
        b.onclick = function () { loadSubmissions(b.dataset.id); };
      });
    }).catch(function () {
      el.innerHTML = '<p class="lead">課題を読み込めませんでした。</p>';
    });
  }

  function loadSubmissions(assignmentId) {
    var el = document.getElementById("subs-" + assignmentId);
    if (!el) return;
    el.innerHTML = '<p class="lead">提出を読み込んでいます…</p>';
    window.GakuCodeDB.listSubmissions(assignmentId).then(function (rows) {
      if (!rows.length) { el.innerHTML = '<p class="note">まだ提出がありません。</p>'; return; }
      el.innerHTML = rows.map(function (r, i) {
        return '<div class="card"><p><b>生徒（' + esc(String(r.uid).slice(-6)) + "）</b>／" +
          esc(r.status === "submitted" ? "提出済み" : r.status) + "／" + esc(String(r.updatedAt || "").slice(0, 10)) + "</p>" +
          '<pre class="output" style="white-space:pre-wrap">' + esc(r.code || "") + "</pre>" +
          '<label>先生コメント<input class="input sub-comment" data-i="' + i + '" value="' +
          esc(r.teacherComment || "") + '" placeholder="コメントを入力してください"></label>' +
          '<p class="actions"><button class="btn2 sub-comment-save" data-i="' + i + '">コメントを保存</button></p></div>';
      }).join("");
      el.querySelectorAll(".sub-comment-save").forEach(function (b) {
        b.onclick = function () {
          var r = rows[Number(b.dataset.i)];
          var input = el.querySelector('.sub-comment[data-i="' + b.dataset.i + '"]');
          window.GakuCodeDB.setTeacherComment(assignmentId, r.uid, input.value.trim())
            .then(function () { b.textContent = "保存しました"; })
            .catch(function () { b.textContent = "保存に失敗しました"; });
        };
      });
    }).catch(function () { el.innerHTML = '<p class="note">提出を読み込めませんでした。</p>'; });
  }

  function loadTasks() {
    var el = document.getElementById("task-list");
    if (!el) return;
    var sess = window.GakuCodeAuth.getSession();
    var myClasses = (sess && sess.claims && sess.claims.classIds) || [];
    Promise.all([window.GakuCodeDB.listAssignments(), window.GakuCodeDB.listMySubmissions()])
    .then(function (pair) {
      var rows = pair[0].filter(function (a) {
        return !myClasses.length || myClasses.indexOf(a.classId) !== -1;
      });
      var mine = {};
      pair[1].forEach(function (r) { mine[r.assignmentId] = r; });
      if (!rows.length) {
        el.innerHTML = '<div class="card"><p>今の課題はありません。</p></div>';
        return;
      }
      el.innerHTML = rows.map(function (a) {
        var sub = mine[a.id];
        var range = (a.lessonFrom || a.lessonTo)
          ? "／レッスン" + (a.lessonFrom || 1) + "〜" + (a.lessonTo || 100) : "";
        return '<div class="card"><h3>' + esc(a.title || "(無題)") + "</h3><p>" +
          (a.course === "python" ? "Python" : "Web") + esc(range) + "／期限 " + esc(a.dueDate || "-") +
          (sub ? '<br><span class="tag ok">提出済み</span>' : "") + "</p>" +
          (sub && sub.teacherComment
            ? '<p>先生コメント：' + esc(sub.teacherComment) + "</p>" : "") +
          '<label>提出するコード・文章<textarea class="code task-code" data-id="' + esc(a.id) +
          '" style="min-height:120px">' + esc(sub ? sub.code || "" : "") + "</textarea></label>" +
          '<p class="actions"><button class="btn task-submit" data-id="' + esc(a.id) + '">' +
          (sub ? "再提出する" : "提出する") + '</button></p><p class="msg" id="task-msg-' + esc(a.id) + '"></p></div>';
      }).join("");
      el.querySelectorAll(".task-submit").forEach(function (b) {
        b.onclick = function () {
          var area = el.querySelector('.task-code[data-id="' + b.dataset.id + '"]');
          var msg = document.getElementById("task-msg-" + b.dataset.id);
          if (!area.value.trim()) { msg.textContent = "提出する内容を入力してください。"; return; }
          b.disabled = true;
          window.GakuCodeDB.saveSubmission({ assignmentId: b.dataset.id, code: area.value })
            .then(function () { loadTasks(); })
            .catch(function () {
              b.disabled = false;
              msg.textContent = "提出に失敗しました。ログイン状態と通信を確認してください。";
            });
        };
      });
    }).catch(function () {
      el.innerHTML = '<div class="card"><p>課題を読み込めませんでした。ログイン状態を確認してください。</p></div>';
    });
  }

  function loadDetail() {
    var t = document.getElementById("detail-typing");
    var w = document.getElementById("detail-works");
    if (!t && !w) return;
    if (t) {
      var typingPromise = selectedStudent
        ? window.GakuCodeDB.listTypingResultsFor(selectedStudent.uid)
        : window.GakuCodeDB.listTypingResults();
      typingPromise.then(function (rows) {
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
        if (b.dataset.course) {
          lessonCourse = b.dataset.course;
          if (b.dataset.go === "lesson") {
            var ni = nextIndex(lessonCourse);
            lessonIndex[lessonCourse] = ni === -1 ? LESSONS[lessonCourse].length - 1 : ni;
          }
        }
        current = b.dataset.go; render();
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
            "#num{font-size:30px;font-weight:800}</style>" +
            "<script>window.onerror=function(m){parent.postMessage({gakucodeLessonError:String(m)},'*');};<\/script>" +
            "</head><body>" + code + "</body></html>";
          setMsg("実行しました。プレビューで結果を確認しましょう。", true);
        } else {
          runPython(code).then(function () { setMsg("実行しました。出力を確認しましょう。", true); });
        }
      };
    }
    var check = document.getElementById("check");
    if (check) {
      check.onclick = function () {
        var code = document.getElementById("code").value;
        var stripped = code
          .replace(/<!--[\s\S]*?-->/g, "")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .split("\n").map(function (line) {
            if (lessonCourse === "py") return line.replace(/(^|\s)#.*$/, "$1");
            return line.replace(/(^|\s)\/\/.*$/, "$1");
          }).join("\n");
        var ok = new RegExp(curLesson().check).test(stripped);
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
    var search = document.getElementById("lesson-search");
    if (search) {
      search.oninput = function () {
        var q = search.value.trim().toLowerCase();
        var hits = 0;
        main.querySelectorAll(".lesson-row").forEach(function (row) {
          var show = !q || row.dataset.search.indexOf(q) !== -1;
          row.style.display = show ? "" : "none";
          if (show && q) hits += 1;
        });
        main.querySelectorAll("details.chapter").forEach(function (d) {
          var any = Array.prototype.some.call(d.querySelectorAll(".lesson-row"), function (r) {
            return r.style.display !== "none";
          });
          d.style.display = any ? "" : "none";
          if (q && any) d.open = true;
        });
        var msg = document.getElementById("lesson-search-msg");
        if (msg) msg.textContent = q ? hits + "件のレッスンが見つかりました。" : "";
      };
    }
    main.querySelectorAll(".choice-btn").forEach(function (b) {
      b.onclick = function () {
        lessonChoice[curLesson().id] = b.dataset.choice;
        main.querySelectorAll(".choice-btn").forEach(function (x) {
          var on = x === b;
          x.classList.toggle("selected", on);
          x.setAttribute("aria-pressed", on);
        });
        var msg = document.getElementById("choice-msg");
        if (msg) msg.textContent = b.dataset.choice + " を選んでいます。いつでも選び直せます。";
      };
    });
    var sw = document.getElementById("switch-course");
    if (sw) sw.onclick = function () { lessonCourse = lessonCourse === "web" ? "py" : "web"; var ni2 = nextIndex(lessonCourse); lessonIndex[lessonCourse] = ni2 === -1 ? 0 : ni2; render(); };
    main.querySelectorAll(".open-lesson").forEach(function (b) {
      b.onclick = function () { lessonCourse = b.dataset.course; lessonIndex[lessonCourse] = Number(b.dataset.index); current = "lesson"; render(); };
    });
    var prev = document.getElementById("prev-lesson");
    if (prev) prev.onclick = function () { lessonIndex[lessonCourse] = Math.max(0, lessonIndex[lessonCourse] - 1); render(); };
    var next = document.getElementById("next-lesson");
    if (next) next.onclick = function () { lessonIndex[lessonCourse] = Math.min(LESSONS[lessonCourse].length - 1, lessonIndex[lessonCourse] + 1); render(); };
    main.querySelectorAll(".quiz-opt").forEach(function (b) {
      b.onclick = function () {
        var correct = Number(b.dataset.index) === (curLesson().quiz || {}).answerIndex;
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
        input.placeholder = "スタートを押すと入力できます";
        var restart = document.getElementById("typing-restart");
        if (restart) restart.style.display = "none";
        var label = document.querySelector(".typing-example-label");
        if (label) label.textContent = "お題（もう一度挑戦できます）";
        var total = tState.correct + tState.miss;
        var acc = total ? Math.round(tState.correct / total * 100) : 0;
        var speed = total;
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
        tStart.textContent = "もう一度スタート（60秒）";
      }
      function tBegin() {
        if (tState && tState.timer) clearInterval(tState.timer);
        var input = document.getElementById("typing-input");
        tState = { phrase: PHRASES[Math.floor(Math.random() * PHRASES.length)], typed: "", correct: 0, miss: 0, startAt: Date.now(), remain: 60, timer: null };
        input.disabled = false; input.value = "";
        input.placeholder = "表示された英文を入力してください";
        input.focus();
        tStart.disabled = true;
        tStart.textContent = "実行中…";
        var restart = document.getElementById("typing-restart");
        if (restart) restart.style.display = "";
        var label = document.querySelector(".typing-example-label");
        if (label) label.textContent = "お題";
        document.getElementById("t-result").innerHTML = "";
        document.getElementById("t-time").textContent = 60;
        tRender();
        tState.timer = setInterval(function () {
          tState.remain -= 1;
          document.getElementById("t-time").textContent = Math.max(0, tState.remain);
          tRender();
          if (tState.remain <= 0) tFinish();
        }, 1000);
      }
      tStart.onclick = tBegin;
      var tRestart = document.getElementById("typing-restart");
      if (tRestart) tRestart.onclick = tBegin;
      var typingInput = document.getElementById("typing-input");
      typingInput.onpaste = function (e) { e.preventDefault(); };
      typingInput.oninput = function (e) {
        if (!tState) return;
        var v = e.target.value.slice(0, tState.phrase.length);
        e.target.value = v;
        var correct = 0;
        for (var i = 0; i < v.length; i++) if (v[i] === tState.phrase[i]) correct += 1;
        tState.correct = (tState.baseCorrect || 0) + correct;
        tState.miss = (tState.baseMiss || 0) + (v.length - correct);
        tState.typed = v;
        if (v === tState.phrase) {
          tState.baseCorrect = tState.correct;
          tState.baseMiss = tState.miss;
          tState.phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
          tState.typed = ""; e.target.value = "";
        }
        tRender();
      };
    }
    var assign = document.getElementById("assign-btn");
    if (assign) {
      assign.onclick = function () {
        var classId = document.getElementById("assign-class").value.trim();
        var title = document.getElementById("assign-title").value.trim();
        var from = Number(document.getElementById("assign-from").value) || null;
        var to = Number(document.getElementById("assign-to").value) || null;
        if (!classId) { setMsg("クラスを入力してください。", false); return; }
        if (!title) { setMsg("課題名を入力してください。", false); return; }
        if ((from && (from < 1 || from > 100)) || (to && (to < 1 || to > 100))) {
          setMsg("レッスン範囲は1〜100で入力してください。", false); return;
        }
        if (from && to && from > to) {
          setMsg("レッスン範囲の開始は終了以下にしてください。", false); return;
        }
        assign.disabled = true;
        window.GakuCodeDB.createAssignment({
          classId: document.getElementById("assign-class").value.trim(),
          title: document.getElementById("assign-title").value.trim(),
          course: document.getElementById("assign-course").value,
          lessonFrom: Number(document.getElementById("assign-from").value) || null,
          lessonTo: Number(document.getElementById("assign-to").value) || null,
          dueDate: document.getElementById("assign-due").value
        }).then(function () {
          assign.disabled = false;
          setMsg("課題を配信しました。", true);
          loadAssignments();
        }).catch(function () {
          assign.disabled = false;
          setMsg("配信に失敗しました。先生権限と通信を確認してください。", false);
        });
      };
    }
    var newWeb = document.getElementById("new-web-work");
    if (newWeb) newWeb.onclick = function () { newWorkEditor("web"); };
    var newPy = document.getElementById("new-py-work");
    if (newPy) newPy.onclick = function () { newWorkEditor("python"); };
    setupWorkEditor();
    loadWorks();
    loadTeacher();
    loadAssignments();
    loadTasks();
    loadDetail();
    var detailBack = document.getElementById("detail-back");
    if (detailBack) detailBack.onclick = function () { selectedStudent = null; current = "teacher"; render(); };
  }

  function render() {
    if (monacoEditor) { monacoEditor.dispose(); monacoEditor = null; }
    renderNav();
    main.innerHTML = SCREENS[current]();
    bind();
    window.scrollTo(0, 0);
  }

  function keyHtml(label, sub, cls) {
    return '<div class="key ' + (cls || "") + '">' + label + (sub ? "<small>" + sub + "</small>" : "") + "</div>";
  }
  function kbBoard(kind) {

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
      '<div class="kb-modal" role="dialog" aria-modal="true" aria-label="キーボードマニュアル"><div style="display:flex;justify-content:space-between;align-items:center">' +
      "<h2 style='margin:0'>キーボードマニュアル</h2>" +
      '<button class="btn2" id="kb-close">閉じる</button></div>' +
      '<div class="kb-tabs"><button class="kb-tab on" data-kb="windows">Windows</button>' +
      '<button class="kb-tab" data-kb="ipad">iPad</button></div>' +
      '<div id="kb-body"></div></div>';
    document.body.appendChild(fab);
    document.body.appendChild(overlay);
    var body = overlay.querySelector("#kb-body");
    body.innerHTML = kbManual("windows");
    fab.onclick = function () {
      overlay.classList.add("open");
      overlay.querySelector("#kb-close").focus();
    };
    function closeKb() { overlay.classList.remove("open"); fab.focus(); }
    overlay.querySelector("#kb-close").onclick = closeKb;
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("open")) closeKb();
    });
    overlay.onclick = function (e) { if (e.target === overlay) overlay.classList.remove("open"); };
    overlay.querySelectorAll(".kb-tab").forEach(function (t) {
      t.onclick = function () {
        overlay.querySelectorAll(".kb-tab").forEach(function (x) { x.classList.remove("on"); });
        t.classList.add("on");
        body.innerHTML = kbManual(t.dataset.kb);
      };
    });
  }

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
    } catch (e) {  }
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

  function checkDemoGate() {
    try {
      if (sessionStorage.getItem("gakucode-demo-entry") === "1") return true;
      if (document.referrer) {
        var refHost = new URL(document.referrer).hostname;
        if (refHost === "gakucode.gakuboard.f5.si" || refHost === location.hostname) return true;
      }
    } catch (e) {  }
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
      "<p>GakuCode 本体トップの「デモを見る」から入ると、全画面とレッスンを体験できます。" +
      "ご契約校の方は、GakuBoard のメニューから GakuCode を開いてください。</p>" +
      '<p class="actions" style="justify-content:center"><a class="btn" href="../" style="text-decoration:none">GakuCode 本体トップへ</a></p>' +
      "</div>";
  }

  if (window.GakuCodeAuth.demoForced) {

    if (checkDemoGate()) {
      setupKeyboardManual();
      setPill("状態：デモモード", "is-demo");
      window.GakuCodeDB.loadProgress().then(function () { render(); });
    } else {
      showDemoGateBlocked();
    }
  } else if (checkLaunchGate()) {
    setupKeyboardManual();
    setPill(window.GakuCodeAuth.configured ? "状態：未ログイン" : "状態：設定未投入", "is-before");

    window.GakuCodeAuth.restore().then(function (sess) {
      if (sess) {
        setPill("状態：ログイン中" + (((sess.displayName && sess.displayName.indexOf("enc:")!==0 ? sess.displayName : "") || sess.email) ? "（" + ((sess.displayName && sess.displayName.indexOf("enc:")!==0 ? sess.displayName : "") || sess.email) + "）" : ""), "is-login");
        return window.GakuCodeDB.loadProgress();
      }
    }).catch(function () {}).then(function () { render(); });
  } else {
    showGateBlocked();
  }
})();
