(function () {
  if (window.top !== window.self) {
    try { window.top.location.href = location.href; }
    catch (e) { document.documentElement.style.display = "none"; }
    return;
  }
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
  var noticeText = "";
  var quizAnswered = {};
  var taskDrafts = {};
  var editingAssignment = null;
  var editorGen = 0;
  var typingTimer = null;
  var idleTimer = null;
  function userLabel() {
    var s = window.GakuCodeAuth.getSession();
    if (!s) return "";
    var name = (s.displayName && s.displayName.indexOf("enc:") !== 0) ? s.displayName : "";
    var email = (s.email && s.email.indexOf("enc:") !== 0) ? s.email : "";
    return name || email || "";
  }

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
  function classLabel(id) {
    var sess = window.GakuCodeAuth && window.GakuCodeAuth.getSession();
    var names = (sess && sess.claims && sess.claims.classNames) || {};
    var name = names[id];
    return (typeof name === "string" && name && name.indexOf("enc:") !== 0) ? name : id;
  }
  function bar(p) {
    return '<div class="bar" role="progressbar" aria-label="進捗" aria-valuetext="' + p + 'パーセント" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100">' +
      '<i style="width:' + p + '%"></i></div>';
  }
  function guide(t) {
    return '<div class="guide"><div class="face" aria-hidden="true">ナビ</div><div class="bubble"><small>ナビ</small>' + esc(t) + "</div></div>";
  }
  function askConfirm(message, okLabel) {
    return new Promise(function (resolve) {
      var prevFocus = document.activeElement;
      var overlay = document.createElement("div");
      overlay.className = "kb-overlay confirm-overlay open";
      overlay.innerHTML =
        '<div class="kb-modal confirm-modal" role="alertdialog" aria-modal="true" aria-label="確認" aria-describedby="confirm-text">' +
        '<p class="confirm-text" id="confirm-text"></p>' +
        '<p class="actions"><button type="button" class="btn2 confirm-cancel">キャンセル</button>' +
        '<button type="button" class="btn confirm-ok"></button></p></div>';
      overlay.querySelector(".confirm-text").textContent = message;
      overlay.querySelector(".confirm-ok").textContent = okLabel || "OK";
      document.body.appendChild(overlay);
      function done(v) {
        overlay.remove();
        document.removeEventListener("keydown", onKey, true);
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(v);
      }
      function onKey(e) {
        if (e.key === "Escape") { e.preventDefault(); done(false); }
        if (e.key === "Tab") {
          var btns = overlay.querySelectorAll("button");
          var first = btns[0], last = btns[btns.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      document.addEventListener("keydown", onKey, true);
      overlay.querySelector(".confirm-cancel").onclick = function () { done(false); };
      overlay.querySelector(".confirm-ok").onclick = function () { done(true); };
      overlay.onclick = function (e) { if (e.target === overlay) done(false); };
      overlay.querySelector(".confirm-cancel").focus();
    });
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
      var sessL = window.GakuCodeAuth.getSession();
      var errL = window.GakuCodeAuth.getRestoreError ? window.GakuCodeAuth.getRestoreError() : "";
      if (sessL && !sessL.demo) {
        return head("はじめに", "ログイン中です" + (userLabel() ? "（" + userLabel() + "さん）" : "") + "。") +
          '<div class="card" style="max-width:560px"><p style="line-height:1.9">' +
          "GakuCodeはGakuBoardのメニューから開くと、そのまま学習を始められます。" +
          "共有端末では、終わったら左のメニューからログアウトしてください。" +
          "30分操作がない場合も自動でログアウトします。</p>" +
          '<p class="actions"><button type="button" class="btn" data-go="home">ホームへ</button></p></div>';
      }
      return head("はじめに：GakuBoardから開いてください", "GakuCodeは、GakuBoardのメニューから開くとそのまま学習を始められます。") +
        (errL ? '<div class="notice" role="alert">' + esc(errL) +
          '<p class="actions"><button type="button" class="btn2" id="restore-retry">再試行する</button></p></div>' : "") +
        '<div class="card" style="max-width:460px">' +
        '<p style="line-height:1.9">GakuBoardにログインして、メニューの「GakuCode」を開いてください。' +
        '契約が有効な学校であれば、追加のログインは必要ありません。</p>' +
        '<p class="actions"><a class="btn" href="https://gakuboard.f5.si/" style="text-decoration:none;width:100%;text-align:center">GakuBoardを開く</a></p>' +
        (window.GakuCodeAuth.demoForced ? "" :
          '<hr style="border:0;border-top:1px solid #dde7e0;margin:16px 0">' +
          '<button type="button" class="btn2" id="open-demo" style="width:100%">デモを見る</button>' +
          '<p class="note">契約前でも、デモで全レッスンを体験できます。先生画面はサンプル表示、管理画面は表示確認のみです。</p>') +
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
      return head("こんにちは" + (userLabel() ? "、" + userLabel() + "さん" : ""), "続きからすぐ再開できます。今日も少しずつ進めましょう。") +
        '<div class="cards">' +
        '<div class="card"><h2>Webコース</h2><p>HTML / CSS / JavaScript<br>' + nextLesson("web") + "</p>" + bar(webPct) +
        "<p>進捗 " + webPct + "%（" + webDone + "/" + LESSONS.web.length + '）</p><br><button type="button" class="btn" data-go="lesson" data-course="web">' + (webDone >= LESSONS.web.length ? "復習する" : webDone ? "続きから" : "はじめる") + "</button></div>" +
        '<div class="card"><h2>Pythonコース</h2><p>基礎からデータ分析まで<br>' + nextLesson("py") + "</p>" + bar(pyPct) +
        "<p>進捗 " + pyPct + "%（" + pyDone + "/" + LESSONS.py.length + '）</p><br><button type="button" class="btn2" data-go="lesson" data-course="py">' + (pyDone >= LESSONS.py.length ? "復習する" : pyDone ? "続きから" : "はじめる") + "</button></div>" +
        '<div class="card"><h2>タイピング</h2><p>60秒の練習で<br>正確さと速さを測ります</p><br><button type="button" class="btn2" data-go="typing">練習する</button></div>' +
        '<div class="card"><h2>マイ作品</h2><p>作ったページやプログラム<br>保存して見返せます</p><br><button type="button" class="btn2" data-go="works">作品を見る</button></div></div>';
    },
    course: function () {
      function list(course, name) {
        var nextIdx = -1;
        LESSONS[course].forEach(function (l, i) {
          if (nextIdx === -1 && !window.GakuCodeDB.isDone(l.id)) nextIdx = i;
        });
        var html = "<h2 style='margin:22px 0 10px'>" + esc(name) + "（全" + LESSONS[course].length +
          "レッスン・クリア " + doneCount(course) + "）</h2>";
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
                '<button type="button" class="btn2 open-lesson" data-course="' + course + '" data-index="' + x.index + '">' +
                (isNext ? "はじめる" : "開く") + "</button></span></div>";
            }).join("") + "</details>";
        });
        return html;
      }
      return head("コース詳細", "章を開いてレッスンを選んでください。「次にやるレッスン」から進めるのがおすすめです。") +
        '<label class="search-label">レッスンを検索<input class="input" id="lesson-search" type="search" ' +
        'placeholder="例：見出し、for、グラフ" autocomplete="off" aria-describedby="lesson-search-msg"></label>' +
        '<p class="note" id="lesson-search-msg" aria-live="polite"></p>' +
        list("web", "Webコース HTML/CSS/JavaScript") + list("py", "Pythonコース");
    },
    lesson: function () {
      var L = curLesson();
      var done = window.GakuCodeDB.isDone(L.id);
      return head((lessonCourse === "web" ? "Web" : "Python") + " レッスン" + L.num + "「" + L.title + "」", L.chapter + "／" + L.mission) +
        '<ol class="steps" aria-label="レッスンの進み方"><li class="step-chip">1 説明</li><li class="step-chip now" aria-current="step">2 例を実行</li>' +
        '<li class="step-chip">3 やってみよう</li><li class="step-chip">4 チェック</li></ol>' +
        guide(L.guide) +
        (L.steps ? '<div class="card"><h2>手順</h2><ol style="margin:0;padding-left:22px;line-height:1.9">' + L.steps.map(function (st) { return "<li>" + esc(st) + "</li>"; }).join("") + "</ol></div>" : "") +
        '<div class="chips">' + L.chips.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") +
        (L.curriculum ? '<span class="chip" style="background:#e6f0ff">学習指導要領：' + esc(L.curriculum) + "</span>" : "") + "</div>" +
        (L.fun ? '<div class="card choice-card"><h2>選んで挑戦</h2>' +
          (L.choice ? '<div class="choice-buttons">' + L.choice.map(function (c, i) {
            var key = String.fromCharCode(65 + i);
            var selected = lessonChoice[L.id] === key;
            return '<button type="button" class="btn2 choice-btn' + (selected ? " selected" : "") + '" data-choice="' + key +
              '" aria-pressed="' + selected + '">' + esc(c) + "</button>";
          }).join("") + '</div><p class="note" id="choice-msg">' +
            (lessonChoice[L.id] ? lessonChoice[L.id] + " を選んでいます。いつでも選び直せます。" : "どちらから始めるか選んでください。") + "</p>" : "") +
          "<p>" + esc(L.fun) + "</p></div>" : "") +
        '<div class="panes"><div class="pane"><div class="pane-head"><span>' + esc(L.file) + '</span><span>コード（書き換えられます）</span></div>' +
        '<textarea class="code" id="code" spellcheck="false" aria-label="' + esc(L.file) + ' のコード" autocapitalize="off" autocomplete="off" autocorrect="off">' + esc(L.code) + "</textarea></div>" +
        '<div class="pane"><div class="pane-head"><span>' + (lessonCourse === "web" ? "プレビュー" : "出力") + '</span><span>実行結果</span></div>' +
        (lessonCourse === "web"
          ? '<iframe class="preview" id="preview" title="プレビュー" sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="&lt;p style=&quot;font-family:sans-serif;padding:24px;font-size:17px;line-height:1.8;color:#3f4f61&quot;&gt;「実行する」を押すと、ここに表示されます。&lt;/p&gt;"></iframe>'
          : '<div class="output" id="output" role="status" aria-live="polite">「実行する」を押すと、ここに結果が出ます。</div>') +
        "</div></div>" +
        '<div class="actions"><button type="button" class="btn" id="run">実行する</button>' +
        '<button type="button" class="btn2" id="check">できたかチェック</button>' +
        '<button type="button" class="btn2" id="hint">ヒント</button>' +
        '<button type="button" class="btn2" id="save-work">作品として保存</button>' +
        '<button type="button" class="btn2" id="prev-lesson"' + (lessonIndex[lessonCourse] === 0 ? " disabled" : "") + ">前のレッスン</button>" +
        '<button type="button" class="btn2" id="next-lesson"' + (lessonIndex[lessonCourse] >= LESSONS[lessonCourse].length - 1 ? " disabled" : "") + ">次のレッスン</button>" +
        '<button type="button" class="btn2" id="switch-course">' + (lessonCourse === "web" ? "Pythonコースへ" : "Webコースへ") + "</button>" +
        '<button type="button" class="btn2" data-go="quiz">このレッスンの確認問題へ</button></div>' +
        '<p class="msg' + (done ? " ok" : "") + '" id="msg" role="status" aria-live="polite">' + (done ? "このレッスンはクリア済みです。" : "") + "</p>";
    },
    quiz: function () {
      var L = curLesson();
      var q = L.quiz || { q: "確認問題", options: ["A", "B", "C"], answerIndex: 0 };
      var letters = ["A", "B", "C", "D"];
      var answered = quizAnswered[L.id];
      return head("確認問題", (lessonCourse === "web" ? "Web" : "Python") + " レッスン" + L.num + "「" + L.title + "」の確認です。初回の回答が記録され、回答後は変更できません。") +
        guide("1問だけ確認しましょう。") +
        '<div class="card"><h2 id="quiz-question">' + esc(q.q) + '</h2><div role="group" aria-labelledby="quiz-question">' +
        q.options.map(function (o, i) {
          return '<button type="button" class="btn2 quiz-opt" data-index="' + i + '"' + (answered ? " disabled" : "") +
            ' style="width:100%;text-align:left;margin-bottom:8px">' + letters[i] + ". " + esc(o) + "</button>";
        }).join("") +
        '</div><p class="msg" id="msg" role="status" aria-live="polite" tabindex="-1">' +
        (answered ? (answered.correct ? "回答済みです（正解でした）。" : "回答済みです（不正解でした）。") +
          (q.explanation ? " " + esc(q.explanation) : "") : "") +
        '</p><p class="actions"><button type="button" class="btn2" data-go="lesson">レッスンへ戻る</button></p></div>';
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
        '<p class="typing-target" id="typing-target" aria-label="お題：the quick brown fox jumps over the lazy dog">the quick brown fox jumps over the lazy dog</p>' +
        '<label class="typing-input-label" for="typing-input">お題の英文を入力</label>' +
        '<input class="input typing-input" id="typing-input" placeholder="スタートを押すと入力できます" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-describedby="typing-target" disabled>' +
        '<p class="actions"><button type="button" class="btn" id="typing-start">スタート（60秒）</button>' +
        '<button type="button" class="btn2" id="typing-restart" style="display:none">やり直す</button></p>' +
        '<p class="msg" id="msg" role="status" aria-live="polite"></p><div id="t-result" role="status" aria-live="polite"></div></div>';
    },
    works: function () {
      if (workEditor) return workEditorHtml();
      return head("マイ作品", "自由に作品を作れます。新しい作品を作るか、保存した作品を開いて編集してください。レッスン画面の「作品として保存」で追加した作品も開けます。") +
        '<div class="cards" style="margin-bottom:16px">' +
        '<div class="card"><h2>Web作品を新規作成</h2><p>index.html / style.css / script.js の3ファイルで作ります。プレビューで確認できます。</p>' +
        '<p class="actions"><button type="button" class="btn" id="new-web-work">Web作品を作る</button></p></div>' +
        '<div class="card"><h2>Python作品を新規作成</h2><p>main.py の1ファイルで作ります。実行して出力を確認できます。</p>' +
        '<p class="actions"><button type="button" class="btn" id="new-py-work">Python作品を作る</button></p></div></div>' +
        '<h2 style="margin:8px 0 12px">保存した作品</h2>' +
        '<div id="works-list"><p class="lead">読み込んでいます…</p></div>';
    },
    tasks: function () {
      return head("課題", "先生から配信された課題を確認して、提出できます。") +
        '<div id="task-list"><p class="lead">読み込んでいます…</p></div>';
    },
    teacher: function () {
      return head("クラス進捗一覧", "誰がどこまで進んだか分かります（判定はサーバー側で行います）。最終学習から7日以上たった生徒と未開始の生徒には印が付きます。") +
        '<div id="teacher-list"><p class="lead">読み込んでいます…</p></div>';
    },
    assign: function () {
      var sessA = window.GakuCodeAuth.getSession();
      var classIds = (sessA && sessA.claims && sessA.claims.classIds) || [];
      var classField = classIds.length
        ? '<label>クラス<select class="input" id="assign-class">' +
          classIds.map(function (c) { return '<option value="' + esc(c) + '">' + esc(classLabel(c)) + "</option>"; }).join("") + "</select></label>"
        : '<label>クラスID<input class="input" id="assign-class" placeholder="例: class-1a"></label>';
      return head("課題を配信", "クラス・レッスン範囲・期限を指定します。配信済みの課題は下の一覧から編集・削除できます。") +
        '<div class="card" style="max-width:560px">' + classField +
        '<label>課題名（最大200文字）<input class="input" id="assign-title" maxlength="200" placeholder="例: Webコース レッスン3〜4"></label>' +
        '<label>コース<select class="input" id="assign-course"><option value="web">Web</option><option value="python">Python</option></select></label>' +
        '<div class="range-fields"><label>レッスン範囲（開始）<input class="input" id="assign-from" type="number" inputmode="numeric" min="1" max="100" placeholder="開始"></label>' +
        '<label>レッスン範囲（終了）<input class="input" id="assign-to" type="number" inputmode="numeric" min="1" max="100" placeholder="終了"></label></div>' +
        '<label>期限（今日以降）<input class="input" id="assign-due" type="date" min="' +
        new Date().toISOString().slice(0, 10) + '"></label>' +
        '<button type="button" class="btn" id="assign-btn">配信する</button> ' +
        '<button type="button" class="btn2" id="assign-cancel" style="display:none">編集をやめる</button>' +
        '<p class="msg" id="msg" role="status" aria-live="polite"></p></div>' +
        '<h2 style="margin:20px 0 8px">配信済みの課題</h2><div id="assign-list"><p class="lead">読み込んでいます…</p></div>';
    },
    detail: function () {
      if (selectedStudent) {
        return head("生徒詳細", selectedStudent.label + " の学習記録です。") +
          '<p class="actions"><button type="button" class="btn2" id="detail-back">クラス進捗へ戻る</button></p>' +
          '<div class="cards"><div class="card"><h2>進捗</h2><p>Web ' + selectedStudent.web + "/" + LESSONS.web.length +
          "／Python " + selectedStudent.python + "/" + LESSONS.py.length + "</p>" +
          bar(Math.round((selectedStudent.web + selectedStudent.python) / (LESSONS.web.length + LESSONS.py.length) * 100)) +
          "<p>最終学習 " + esc(selectedStudent.last || "-") + "</p></div>" +
          '<div class="card"><h2>タイピング直近</h2><div id="detail-typing"><p>読み込んでいます…</p></div></div></div>';
      }
      var webDone = doneCount("web"), pyDone = doneCount("py");
      var pct = Math.round((webDone + pyDone) / (LESSONS.web.length + LESSONS.py.length) * 100);
      return head("学習記録", "自分のレッスン履歴、作品、タイピングの推移を見られます。先生は「クラス進捗」から生徒を選ぶと個別の記録が見られます。") +
        '<div class="cards"><div class="card"><h2>進捗</h2><p>Web ' + webDone + "/" + LESSONS.web.length +
        "／Python " + pyDone + "/" + LESSONS.py.length + "</p>" + bar(pct) + "<p>" + pct + '%</p></div>' +
        '<div class="card"><h2>タイピング直近</h2><div id="detail-typing"><p>読み込んでいます…</p></div></div>' +
        '<div class="card"><h2>作品</h2><div id="detail-works"><p>読み込んでいます…</p></div></div></div>';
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
      return head("学校管理", "契約・学校・役割は GakuBoard 側で管理され、ここでは確認のみできます。" +
        (sess && sess.demo ? "デモでは表示確認のみで、実データは表示されません。" : "")) +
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
    if (role === "school_admin" || role === "tenant_admin") return NAV;
    return [NAV[0], student];
  }
  function showDemoExit() {
    try { sessionStorage.removeItem("gakucode-demo-entry"); } catch (e) {}
    sidebar.innerHTML = "";
    setPill("状態：デモ終了", "is-demo");
    main.innerHTML =
      '<div class="card" style="max-width:680px;margin:40px auto;padding:36px">' +
      "<h1>デモを終了しました</h1>" +
      '<p class="lead">デモの進捗・作品はこのブラウザにデモ用として残ります。本番の記録とは別に保存されています。</p>' +
      '<p class="actions"><a class="btn" href="../" style="text-decoration:none">GakuCode 本体トップへ</a>' +
      '<button type="button" class="btn2" id="demo-clear">デモデータを消して終了</button>' +
      '<button type="button" class="btn2" id="demo-back">デモに戻る</button></p>' +
      '<p class="msg" id="msg" role="status" aria-live="polite"></p></div>';
    document.getElementById("demo-clear").onclick = function () {
      window.GakuCodeDB.clearDemoData();
      setMsg("デモデータを消しました。本体トップへ移動できます。", true);
    };
    document.getElementById("demo-back").onclick = function () {
      try { sessionStorage.setItem("gakucode-demo-entry", "1"); } catch (e) {}
      current = "home"; render();
    };
  }
  function renderNav() {
    var groups = navGroups();
    var visible = {};
    groups.forEach(function (g) { g[1].forEach(function (item) { visible[item[0]] = true; }); });
    if (!visible[current]) current = visible.login && !window.GakuCodeAuth.getSession() && !window.GakuCodeAuth.demoForced ? "login" : "home";
    var sessN = window.GakuCodeAuth.getSession();
    sidebar.innerHTML = groups.map(function (g) {
      return '<div class="nav-section" role="group" aria-label="' + esc(g[0]) + '"><div class="nav-group" aria-hidden="true">' + esc(g[0]) + "</div>" + g[1].map(function (item) {
        return '<button type="button" class="nav-btn' + (current === item[0] ? " on" : "") + '" data-screen="' + item[0] + '"' +
          (current === item[0] ? ' aria-current="page"' : "") + ">" + esc(item[1]) + "</button>";
      }).join("") + "</div>";
    }).join("") +
      (sessN || window.GakuCodeAuth.demoForced
        ? '<div class="nav-group">アカウント</div><button type="button" class="nav-btn" id="logout-btn">' +
          (window.GakuCodeAuth.demoForced ? "デモを終了" : "ログアウト") + "</button>"
        : "");
    sidebar.querySelectorAll(".nav-btn[data-screen]").forEach(function (b) {
      b.onclick = function () {
        var go = function () {
          workEditor = null; workDirty = false;
          current = b.dataset.screen; render();
        };
        if (workEditor && workDirty) {
          askConfirm("未保存の変更があります。画面を移動しますか？", "移動する").then(function (ok) { if (ok) go(); });
        } else go();
      };
    });
    var logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.onclick = function () {
        if (window.GakuCodeAuth.demoForced) { showDemoExit(); return; }
        askConfirm("ログアウトしますか？共有端末では、終わったらログアウトしてください。", "ログアウト").then(function (ok) {
          if (!ok) return;
          window.GakuCodeAuth.signOut().then(function () {
            selectedStudent = null; workEditor = null; current = "login";
            setPill("状態：未ログイン", "is-before");
            render();
          });
        });
      };
    }
  }
  function setMsg(text, ok) {
    var m = document.getElementById("msg");
    if (m) { m.setAttribute("aria-live", "polite"); m.textContent = text; m.className = "msg" + (ok ? " ok" : ""); }
  }
  var pyWorker = null;
  var pySeq = 0;
  var pyPending = null;
  function stopPyWorker() {
    if (pyWorker) { try { pyWorker.terminate(); } catch (e) {} pyWorker = null; }
  }
  function pyRequest(code, mode) {
    if (pyPending) return Promise.reject(new Error("busy"));
    if (!pyWorker) {
      try { pyWorker = new Worker("js/python-worker.js"); }
      catch (e) { return Promise.reject(new Error("worker-unavailable")); }
      pyWorker.onmessage = function (e) {
        var d = e.data || {};
        if (!pyPending || d.id !== pyPending.id) return;
        var pending = pyPending; pyPending = null;
        clearTimeout(pending.timer);
        pending.resolve(d);
      };
      pyWorker.onerror = function () {
        var pending = pyPending; pyPending = null;
        stopPyWorker();
        if (pending) { clearTimeout(pending.timer); pending.reject(new Error("worker-error")); }
      };
    }
    var id = ++pySeq;
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () {
        pyPending = null;
        stopPyWorker();
        reject(new Error("timeout"));
      }, 15000);
      pyPending = { id: id, resolve: resolve, reject: reject, timer: timer };
      pyWorker.postMessage({ id: id, code: code, mode: mode || "run" });
    });
  }
  function pyErrorText(text) {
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
    return "エラーが発生しました。" +
      (lineMatch ? "\n" + lineMatch[1] + "行目付近を確認してください。" : "") +
      (hint ? "\n対処のヒント: " + hint : "") + "\n\n詳しい内容:\n" + text;
  }
  function runPython(code) {
    var out = document.getElementById("output");
    if (/\binput\s*\(/.test(code)) {
      if (out) out.textContent = "この画面では input() による入力は使えません。変数に値を入れて実行してください。";
      return Promise.resolve({ ok: false });
    }
    if (pyPending) {
      if (out) out.textContent = "実行中です。終わるまで待ってください。";
      return Promise.resolve({ ok: false });
    }
    if (out) out.textContent = "実行しています…（初回は読み込みに時間がかかります）";
    return pyRequest(code, "run").then(function (d) {
      var el = document.getElementById("output");
      var text = d.output || "";
      if (d.truncated) text += "\n（出力が多いため10,000文字で切り取りました）";
      if (!d.ok) {
        if (el) el.textContent = (text ? text + "\n" : "") + pyErrorText(d.error || "");
        setMsg("エラーが発生しました。出力欄の説明を確認してください。", false);
        return { ok: false };
      }
      if (el) el.textContent = text || "（出力なし）";
      return { ok: true, output: text };
    }).catch(function (e) {
      var el = document.getElementById("output");
      var msg = e && e.message === "timeout"
        ? "実行が15秒を超えたため止めました。無限ループになっていないか確認して、もう一度実行してください。"
        : "Pythonを実行できませんでした。通信を確認して、もう一度実行してください。";
      if (el) el.textContent = msg;
      setMsg(msg, false);
      return { ok: false };
    });
  }
  function checkPythonSyntax(code) {
    return pyRequest(code, "compile").then(function (d) {
      return d.ok ? { ok: true } : { ok: false, error: d.error || "" };
    }).catch(function (e) {
      return { ok: false, unavailable: true, error: String(e && e.message || e) };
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
    var allowed = (w && w.course === "python") ? ["main.py"] : ["index.html", "style.css", "script.js"];
    var code = (w && typeof w.code === "string") ? w.code : "";
    var files = {};
    var parsedFiles = null;
    try {
      var parsed = JSON.parse(code);
      if (parsed && parsed.format === "gakucode-files-v1" && parsed.files &&
          typeof parsed.files === "object" && !Array.isArray(parsed.files)) parsedFiles = parsed.files;
    } catch (e) {  }
    allowed.forEach(function (name) {
      if (parsedFiles && typeof parsedFiles[name] === "string") files[name] = parsedFiles[name];
      else if (!parsedFiles && name === allowed[0]) files[name] = code;
      else files[name] = "";
    });
    return files;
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
      return '<button type="button" role="tab" aria-selected="' + (name === w.active) + '" class="work-tab' + (name === w.active ? " on" : "") + '" data-file="' + esc(name) + '">' + esc(name) + "</button>";
    }).join("");
    var snippets = (WORK_SNIPPETS[w.active] || []).map(function (s, i) {
      return '<button type="button" class="btn2 snippet-btn" data-snippet="' + i + '">' + esc(s[0]) + "</button>";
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
      '<label style="font-weight:800">タイトル（最大200文字）<input class="input" id="work-title" maxlength="200" value="' + esc(w.title) + '" placeholder="作品のタイトルを入力してください"></label>' +
      '<div class="work-tabs" role="tablist" aria-label="作品のファイル">' + tabs + "</div>" +
      '<div class="snippet-row"><span>スニペットを挿入：</span>' + snippets + "</div>" +
      '<div id="monaco-box" class="monaco-box" role="group" aria-label="コードエディタ" style="display:none"></div>' +
      '<textarea class="code" id="work-fallback" spellcheck="false" aria-label="' + esc(w.active) + ' のコード" autocapitalize="off" autocomplete="off" autocorrect="off">' + esc(w.files[w.active]) + "</textarea>" +
      '<p class="note" id="editor-note">エディタを読み込んでいます…</p>' +
      '<div class="actions"><button type="button" class="btn" id="work-run">' + (w.course === "python" ? "実行する" : "プレビューする") + "</button>" +
      '<button type="button" class="btn" id="work-save">保存する</button>' +
      (w.id ? '<button type="button" class="btn2" id="work-delete">この作品を削除</button>' : "") +
      '<button type="button" class="btn2" id="work-back">一覧へ戻る</button></div>' +
      '<p class="msg" id="msg" role="status" aria-live="polite"></p></div>' +
      '<div class="panes" style="margin-top:14px"><div class="pane"><div class="pane-head"><span>' +
      (w.course === "python" ? "出力" : "プレビュー") + '</span><span>実行結果</span></div>' +
      (w.course === "python"
        ? '<div class="output" id="output" role="status" aria-live="polite">「実行する」を押すと、ここに結果が出ます。</div>'
        : '<iframe class="preview" id="work-preview" title="作品プレビュー" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>') +
      '</div><div class="pane qa-panel"><div class="pane-head"><span>Q&amp;A</span><span>よくある質問</span></div>' +
      '<div class="qa-body">' + qa + "</div></div></div>";
  }
  function syncEditorToFiles() {
    if (!workEditor) return;
    var titleInput = document.getElementById("work-title");
    if (titleInput) workEditor.title = titleInput.value;
    if (monacoEditor) workEditor.files[workEditor.active] = monacoEditor.getValue();
    else {
      var fb = document.getElementById("work-fallback");
      if (fb) workEditor.files[workEditor.active] = fb.value;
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
      s.integrity = "sha384-pHG02SG8pId94Np3AbPmBEJ1yPqaH0IkJGLSNGXYmuGhkazT8Lr/57WYpbkGjJtu";
      s.crossOrigin = "anonymous";
      s.onload = function () {
        window.require.config({ paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs" } });
        window.require(["vs/editor/editor.main"], function () {
          clearTimeout(timer); resolve(window.monaco);
        }, function (e) { clearTimeout(timer); reject(e); });
      };
      s.onerror = function () { clearTimeout(timer); reject(new Error("load failed")); };
      document.head.appendChild(s);
    });
    monacoPromise.catch(function () { monacoPromise = null; });
    return monacoPromise;
  }
  function setupWorkEditor() {
    if (!workEditor) return;
    var gen = ++editorGen;
    var box = document.getElementById("monaco-box");
    var fb = document.getElementById("work-fallback");
    var note = document.getElementById("editor-note");
    function tryLoad() {
      loadMonaco().then(function (monaco) {
        if (gen !== editorGen || !workEditor) return;
        var liveBox = document.getElementById("monaco-box");
        if (!liveBox || liveBox !== box) return;
        syncEditorToFiles();
        if (monacoEditor) { monacoEditor.dispose(); monacoEditor = null; }
        box.style.display = "";
        if (fb) fb.style.display = "none";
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
        if (gen !== editorGen) return;
        if (box) box.style.display = "none";
        if (fb) fb.style.display = "block";
        if (note) {
          note.innerHTML = "高機能エディタを読み込めなかったため、通常の入力欄で編集できます。 " +
            '<button class="btn2" id="editor-retry" type="button">読み込みを再試行</button>';
          var retry = document.getElementById("editor-retry");
          if (retry) retry.onclick = function () {
            note.textContent = "エディタを読み込んでいます…";
            tryLoad();
          };
        }
      });
    }
    tryLoad();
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
          workDirty = true;
          syncEditorToFiles();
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
      askConfirm("この作品を削除しますか？", "削除する").then(function (ok) {
        if (!ok) return;
        window.GakuCodeDB.deleteWork(workEditor.id).then(function () {
          workEditor = null; render();
        }).catch(function () { setMsg("削除に失敗しました。通信を確認してください。", false); });
      });
    };
    var backBtn = document.getElementById("work-back");
    if (backBtn) backBtn.onclick = function () {
      var go = function () { workEditor = null; workDirty = false; render(); };
      if (workDirty) {
        askConfirm("未保存の変更があります。一覧へ戻りますか？", "戻る").then(function (ok) { if (ok) go(); });
      } else go();
    };
    var titleInput = document.getElementById("work-title");
    if (titleInput) titleInput.oninput = function () { workDirty = true; if (workEditor) workEditor.title = titleInput.value; };
    if (fb) fb.oninput = function () { workDirty = true; };
  }
  var PREVIEW_CSP = "<meta http-equiv=\"Content-Security-Policy\" content=\"" +
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
    "img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; " +
    "frame-src 'none'; child-src 'none'; worker-src 'none'; object-src 'none'; " +
    "manifest-src 'none'; form-action 'none'; base-uri 'none'\">";
  function previewGuard() {
    try {
      var ch = new MessageChannel();
      parent.postMessage({ gakucodePreviewPort: true }, "*", [ch.port2]);
      ch.port1.postMessage("ping");
      setInterval(function () { ch.port1.postMessage("ping"); }, 400);
    } catch (e) {}
    function blocked() {
      try { parent.postMessage({ gakucodePreviewBlocked: true }, "*"); } catch (e) {}
    }
    function onNav(e) {
      var t = e.target;
      var a = t && t.closest ? t.closest("a[href],area[href]") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (href.charAt(0) === "#") return;
      e.preventDefault(); e.stopPropagation(); blocked();
    }
    document.addEventListener("click", onNav, true);
    document.addEventListener("auxclick", onNav, true);
    document.addEventListener("submit", function (e) {
      e.preventDefault(); e.stopPropagation(); blocked();
    }, true);
    function sweep() {
      var metas = document.querySelectorAll("meta[http-equiv]");
      for (var i = 0; i < metas.length; i++) {
        if (String(metas[i].getAttribute("http-equiv")).toLowerCase() === "refresh") {
          metas[i].remove(); blocked();
        }
      }
    }
    if (window.MutationObserver) {
      new MutationObserver(sweep).observe(document.documentElement,
        { childList: true, subtree: true });
    }
    sweep();
  }
  var PREVIEW_GUARD = "<script>(" + previewGuard.toString() + ")();<\/script>";
  function armPreview(frame) {
    frame.dataset.previewArmed = "1";
    frame._previewPingAt = 0;
    if (frame._previewPort) { try { frame._previewPort.close(); } catch (e) {} }
    frame._previewPort = null;
  }
  function guardPreviewFrame(frame) {
    if (!frame || frame.dataset.navGuard) return;
    frame.dataset.navGuard = "1";
    frame.addEventListener("load", function () {
      if (!frame.dataset.previewArmed) return;
      var loadAt = Date.now();
      setTimeout(function () {
        if (!frame.isConnected || !frame.dataset.previewArmed) return;
        if (frame._previewPingAt > loadAt) return;
        delete frame.dataset.previewArmed;
        frame.srcdoc = "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'>" +
          PREVIEW_CSP + "</head><body><p style='font-family:sans-serif;padding:24px;" +
          "font-size:17px;line-height:1.8;color:#3f4f61'>" +
          "プレビューから外部ページへは移動できません。</p></body></html>";
        setMsg("プレビューから外部ページへの移動を止めました。", false);
      }, 1500);
    });
  }
  function runWorkPreview() {
    syncEditorToFiles();
    var w = workEditor;
    if (w.course === "python") {
      runPython(w.files["main.py"] || "").then(function () {});
      return;
    }
    var html = w.files["index.html"] || "";
    var css = String(w.files["style.css"] || "").replace(/<\/style/gi, "<\\/style");
    var js = String(w.files["script.js"] || "").replace(/<\/script/gi, "<\\/script");
    var style = "<style>\n" + css + "\n</style>";
    var script = "<script>window.onerror=function(m,s,l){parent.postMessage({gakucodeWorkError:String(m),line:l},'*');};<\/script>" +
      "<script>\n" + js + "\n<\/script>";
    var doc = "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'>" + PREVIEW_CSP +
      PREVIEW_GUARD + style +
      "</head><body>" + html + script + "</body></html>";
    var workFrameEl = document.getElementById("work-preview");
    armPreview(workFrameEl);
    workFrameEl.srcdoc = doc;
    setMsg("プレビューを表示しました。ボタンがある場合は押すなどして、動きを確認してください。", true);
  }
  function saveCurrentWork() {
    syncEditorToFiles();
    var w = workEditor;
    var title = document.getElementById("work-title").value.trim();
    if (!title) { setMsg("タイトルを入力してください。", false); return; }
    if (title.length > 200) { setMsg("タイトルは200文字以内にしてください。", false); return; }
    w.title = title;
    var code = w.course === "python"
      ? (w.files["main.py"] || "")
      : JSON.stringify({ format: "gakucode-files-v1", files: w.files });
    if (code.length > 100000) {
      setMsg("作品が大きすぎます（現在" + code.length + "文字／最大100,000文字）。内容を減らしてください。", false);
      return;
    }
    var snapshot = title + "\n" + code;
    var saveBtn2 = document.getElementById("work-save");
    if (saveBtn2) saveBtn2.disabled = true;
    window.GakuCodeDB.saveWork({
      id: w.id, title: title, course: w.course, lessonId: w.lessonId, code: code
    }).then(function (record) {
      if (saveBtn2) saveBtn2.disabled = false;
      w.id = record.id;
      syncEditorToFiles();
      var nowCode = w.course === "python"
        ? (w.files["main.py"] || "")
        : JSON.stringify({ format: "gakucode-files-v1", files: w.files });
      workDirty = (w.title.trim() + "\n" + nowCode) !== snapshot;
      setMsg(workDirty
        ? "保存しました。保存中に加えた変更はまだ保存されていません。もう一度保存してください。"
        : "作品を保存しました。マイ作品の一覧から開いて編集できます。", true);
    }).catch(function (e) {
      if (saveBtn2) saveBtn2.disabled = false;
      setMsg((e && e.message) || "保存に失敗しました。ログイン状態と通信を確認してください。", false);
    });
  }
  window.addEventListener("message", function (e) {
    if (e.origin !== "null" && e.origin !== location.origin) return;
    var lessonFrame = document.getElementById("preview");
    var workFrame = document.getElementById("work-preview");
    if (e.data && e.data.gakucodeLessonError && current === "lesson" &&
        lessonFrame && e.source === lessonFrame.contentWindow) {
      setMsg("JavaScriptでエラーが発生しました。内容: " + e.data.gakucodeLessonError, false);
    }
    if (e.data && e.data.gakucodePreviewPort && e.ports && e.ports[0] &&
        ((lessonFrame && e.source === lessonFrame.contentWindow) ||
         (workFrame && e.source === workFrame.contentWindow))) {
      var pingFrame = (lessonFrame && e.source === lessonFrame.contentWindow)
        ? lessonFrame : workFrame;
      if (pingFrame._previewPort) { try { pingFrame._previewPort.close(); } catch (err) {} }
      pingFrame._previewPort = e.ports[0];
      pingFrame._previewPort.onmessage = function () {
        pingFrame._previewPingAt = Date.now();
      };
      pingFrame._previewPingAt = Date.now();
    }
    if (e.data && e.data.gakucodePreviewBlocked &&
        ((lessonFrame && e.source === lessonFrame.contentWindow) ||
         (workFrame && e.source === workFrame.contentWindow))) {
      setMsg("プレビューから外部ページへの移動はできません。ページ内のリンク（#から始まるもの）は使えます。", false);
    }
    if (e.data && e.data.gakucodeWorkError && workEditor &&
        workFrame && e.source === workFrame.contentWindow) {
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
      el.innerHTML = (works.truncated ? '<p class="note">作品が多いため、更新の新しい200件までを表示しています。</p>' : "") +
        '<div class="cards">' + works.map(function (w) {
        return '<div class="card"><h2>' + esc(w.title) + "</h2><p>" +
          (w.course === "python" ? "Python" : "Web") + "／" + esc(String(w.updatedAt || "").slice(0, 10)) +
          '</p><p class="actions"><button type="button" class="btn2 work-open" data-id="' + esc(w.id) + '">開いて編集</button>' +
          '<button type="button" class="btn2 work-delete" data-id="' + esc(w.id) + '">削除</button></p></div>';
      }).join("") + "</div>";
      el.querySelectorAll(".work-open").forEach(function (b) {
        b.onclick = function () {
          var w = works.filter(function (x) { return x.id === b.dataset.id; })[0];
          if (w) openWorkEditor(w);
        };
      });
      el.querySelectorAll(".work-delete").forEach(function (b) {
        b.onclick = function () {
          askConfirm("この作品を削除しますか？", "削除する").then(function (ok) {
            if (!ok) return;
            window.GakuCodeDB.deleteWork(b.dataset.id).then(loadWorks).catch(function () {
              el.insertAdjacentHTML("afterbegin", '<p class="msg" role="alert">削除に失敗しました。通信を確認してください。</p>');
            });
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
        el.innerHTML = '<div class="table-wrap" tabindex="0" role="region" aria-label="生徒の進捗表（横にスクロールできます）"><table><caption class="visually-hidden">生徒の進捗</caption><tr><th scope="col">生徒</th><th scope="col" class="num">Web</th><th scope="col" class="num">Python</th><th scope="col">最終学習</th><th scope="col">状態</th></tr>' +
          '<tr><td>生徒A（デモ）</td><td class="num">35%</td><td class="num">40%</td><td>今日</td><td>-</td></tr>' +
          '<tr><td>生徒B（デモ）</td><td class="num">60%</td><td class="num">20%</td><td>8日前</td><td><span class="tag stagnant">7日以上学習記録なし</span></td></tr></table></div>' +
          '<p class="note">デモ表示です。本番では自校の実進捗が集計表示されます。</p>';
        return;
      }
      var sessT = window.GakuCodeAuth.getSession();
      var myClasses = (sessT && sessT.claims && sessT.claims.classIds) || [];
      var roleT = sessT && sessT.claims && sessT.claims.role;
      var scopedUids = null;
      if (roleT === "teacher" && myClasses.length && profiles.length) {
        scopedUids = {};
        profiles.forEach(function (pr) {
          var cls = Array.isArray(pr.classIds) ? pr.classIds : [];
          if (cls.some(function (c) { return myClasses.indexOf(c) !== -1; })) scopedUids[pr.uid] = true;
        });
      }
      var byUid = {};
      profiles.forEach(function (pr) {
        if (scopedUids && !scopedUids[pr.uid]) return;
        if (pr.role && pr.role !== "student") return;
        byUid[pr.uid] = { web: 0, python: 0, last: "" };
      });
      rows.forEach(function (r) {
        if (scopedUids && !scopedUids[r.uid]) return;
        if (!byUid[r.uid]) byUid[r.uid] = { web: 0, python: 0, last: "" };
        if (r.done) byUid[r.uid][r.course === "python" ? "python" : "web"] += 1;
        if (String(r.updatedAt || "") > byUid[r.uid].last) byUid[r.uid].last = String(r.updatedAt || "");
      });
      if (!Object.keys(byUid).length) {
        el.innerHTML = '<div class="card"><p>まだ進捗データがありません。</p></div>';
        return;
      }
      var nowMs = Date.now();
      el.innerHTML = ((rows.truncated || profiles.truncated) ? '<p class="note">データが多いため上限を超えた分は表示されていません。管理者に確認してください。</p>' : "") +
        (scopedUids ? '<p class="note">担当クラス（' + esc(myClasses.map(classLabel).join("、")) + '）の生徒を表示しています。</p>' : "") +
        '<div class="table-wrap" tabindex="0" role="region" aria-label="生徒の進捗表（横にスクロールできます）"><table><caption class="visually-hidden">担当クラスの生徒の進捗</caption><tr><th scope="col">生徒</th><th scope="col">クラス</th><th scope="col" class="num">Web</th><th scope="col" class="num">Python</th><th scope="col">最終学習</th><th scope="col">状態</th><th scope="col"><span class="visually-hidden">操作</span></th></tr>' +
        Object.keys(byUid).map(function (u) {
          var a = byUid[u];
          var pr = profByUid[u] || {};
          var name = (pr.displayName && pr.displayName.indexOf("enc:") !== 0)
            ? pr.displayName : "生徒（" + u.slice(-6) + "）";
          var cls = (Array.isArray(pr.classIds) && pr.classIds.map(classLabel).join("、")) || "-";
          a.label = name; a.uid = u; a.lastDate = a.last.slice(0, 10);
          var lastMs = a.last ? Date.parse(a.last) : NaN;
          var stagnant = !a.last || (isFinite(lastMs) && nowMs - lastMs >= 7 * 24 * 3600 * 1000);
          var state = !a.last
            ? '<span class="tag stagnant">未開始</span>'
            : stagnant ? '<span class="tag stagnant">7日以上学習記録なし</span>' : "-";
          return "<tr><td>" + esc(name) + "</td><td>" + esc(cls) + "</td><td class='num'>" + a.web + "/" + LESSONS.web.length +
            "</td><td class='num'>" + a.python + "/" + LESSONS.py.length + "</td><td>" +
            esc(a.lastDate || "-") + "</td><td>" + state +
            '</td><td><button type="button" class="btn2 student-detail" data-uid="' + esc(u) + '">詳細</button></td></tr>';
        }).join("") + "</table></div>" +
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
    var sessA = window.GakuCodeAuth.getSession();
    var teacherClasses = (sessA && sessA.claims && sessA.claims.classIds) || [];
    window.GakuCodeDB.listAssignments({ classIds: teacherClasses }).then(function (rows) {
      el.innerHTML = (rows.truncated ? '<p class="note">課題が多いため、作成の新しい200件までを表示しています。</p>' : "") +
        (rows.length ? rows.map(function (a) {
        return '<div class="row"><span>' + esc(a.title || "(無題)") + "（" + esc(a.classId ? classLabel(a.classId) : "-") + "）</span>" +
          "<span><small>期限 " + esc(a.dueDate || "-") + '</small> ' +
          '<button type="button" class="btn2 assign-subs" data-id="' + esc(a.id) + '">提出を見る</button> ' +
          '<button type="button" class="btn2 assign-edit" data-id="' + esc(a.id) + '">編集</button> ' +
          '<button type="button" class="btn2 assign-delete" data-id="' + esc(a.id) + '">削除</button></span></div>' +
          '<div id="subs-' + esc(a.id) + '"></div>';
      }).join("") : '<p class="lead">配信済みの課題はありません。</p>') +
        '<div id="deleted-subs"></div>';
      loadDeletedSubmissions();
      el.querySelectorAll(".assign-subs").forEach(function (b) {
        b.onclick = function () { loadSubmissions(b.dataset.id); };
      });
      el.querySelectorAll(".assign-edit").forEach(function (b) {
        b.onclick = function () {
          var a = rows.filter(function (x) { return x.id === b.dataset.id; })[0];
          if (!a) return;
          editingAssignment = a.id;
          document.getElementById("assign-class").value = a.classId || "";
          document.getElementById("assign-class").disabled = true;
          document.getElementById("assign-title").value = a.title || "";
          document.getElementById("assign-course").value = a.course || "web";
          document.getElementById("assign-from").value = a.lessonFrom || "";
          document.getElementById("assign-to").value = a.lessonTo || "";
          document.getElementById("assign-due").value = a.dueDate || "";
          document.getElementById("assign-btn").textContent = "変更を保存する";
          document.getElementById("assign-cancel").style.display = "";
          setMsg("課題を編集中です。内容を直して「変更を保存する」を押してください。", true);
          window.scrollTo(0, 0);
        };
      });
      el.querySelectorAll(".assign-delete").forEach(function (b) {
        b.onclick = function () {
          askConfirm("この課題を削除しますか？提出済みの記録は「削除された課題の提出」に残りますが、生徒の課題一覧からは消えます。", "削除する").then(function (ok) {
            if (!ok) return;
            b.disabled = true;
            window.GakuCodeDB.deleteAssignment(b.dataset.id).then(function () {
              if (editingAssignment === b.dataset.id) editingAssignment = null;
              loadAssignments();
            }).catch(function (e) {
              b.disabled = false;
              setMsg((e && e.message) || "課題の削除に失敗しました。先生権限と通信を確認してください。", false);
            });
          });
        };
      });
    }).catch(function () {
      el.innerHTML = '<p class="lead">課題を読み込めませんでした。</p>';
    });
  }
  function renderSubmissionRows(el, rows) {
      if (!rows.length) { el.innerHTML = '<p class="note">まだ提出がありません。</p>'; return; }
      el.innerHTML = (rows.truncated ? '<p class="note">提出が多いため500件までを表示しています。</p>' : "") +
        rows.map(function (r, i) {
        return '<div class="card"><p><b>生徒（' + esc(String(r.uid).slice(-6)) + "）</b>／" +
          esc(r.status === "submitted" ? "提出済み" : r.status) + "／" + esc(String(r.updatedAt || "").slice(0, 10)) + "</p>" +
          '<pre class="output" style="white-space:pre-wrap">' + esc(r.code || "") + "</pre>" +
          '<label>先生コメント（最大2,000文字）<input class="input sub-comment" data-i="' + i +
          '" maxlength="2000" value="' + esc(r.teacherComment || "") +
          '" placeholder="コメントを入力してください"></label>' +
          '<p class="char-count sub-comment-count" data-i="' + i + '">' +
          String(r.teacherComment || "").length + ' / 2,000文字</p>' +
          '<p class="actions"><button type="button" class="btn2 sub-comment-save" data-i="' + i + '">コメントを保存</button></p>' +
          '<p class="msg sub-comment-msg" role="status" aria-live="polite" data-i="' + i + '"></p></div>';
      }).join("");
      el.querySelectorAll(".sub-comment").forEach(function (input) {
        input.oninput = function () {
          var count = el.querySelector('.sub-comment-count[data-i="' + input.dataset.i + '"]');
          if (count) count.textContent = input.value.length + " / 2,000文字";
          var btn = el.querySelector('.sub-comment-save[data-i="' + input.dataset.i + '"]');
          if (btn) btn.textContent = "コメントを保存";
        };
      });
      el.querySelectorAll(".sub-comment-save").forEach(function (b) {
        b.onclick = function () {
          var r = rows[Number(b.dataset.i)];
          var input = el.querySelector('.sub-comment[data-i="' + b.dataset.i + '"]');
          var msg = el.querySelector('.sub-comment-msg[data-i="' + b.dataset.i + '"]');
          if (input.value.length > 2000) { if (msg) msg.textContent = "コメントは2,000文字以内にしてください。"; return; }
          b.disabled = true;
          window.GakuCodeDB.setTeacherComment(r.assignmentId, r.uid, input.value.trim())
            .then(function () {
              b.disabled = false; b.textContent = "保存しました";
              if (msg) msg.textContent = "コメントを保存しました。";
            })
            .catch(function (e) {
              b.disabled = false; b.textContent = "コメントを保存";
              if (msg) msg.textContent = (e && e.message) || "保存に失敗しました。通信を確認してください。";
            });
        };
      });
  }
  function loadSubmissions(assignmentId) {
    var el = document.getElementById("subs-" + assignmentId);
    if (!el) return;
    el.innerHTML = '<p class="lead">提出を読み込んでいます…</p>';
    window.GakuCodeDB.listSubmissions(assignmentId).then(function (rows) {
      renderSubmissionRows(el, rows);
    }).catch(function () { el.innerHTML = '<p class="note">提出を読み込めませんでした。</p>'; });
  }
  function loadDeletedSubmissions() {
    var el = document.getElementById("deleted-subs");
    if (!el || !window.GakuCodeDB.listDeletedSubmissions) return;
    window.GakuCodeDB.listDeletedSubmissions().then(function (rows) {
      if (!rows.length) { el.innerHTML = ""; return; }
      var groups = {}, order = [];
      rows.forEach(function (r) {
        if (!groups[r.assignmentId]) { groups[r.assignmentId] = []; order.push(r.assignmentId); }
        groups[r.assignmentId].push(r);
      });
      el.innerHTML = "<h2>削除された課題の提出</h2>" +
        (rows.truncated ? '<p class="note">提出が多いため一部だけを表示しています。</p>' : "") +
        order.map(function (assignmentId, i) {
          var first = groups[assignmentId][0];
          return '<div class="row"><span>' + esc(first.assignmentTitle || "(削除された課題)") +
            "（" + esc(first.classId ? classLabel(first.classId) : "-") + "）</span>" +
            "<span><small>" + groups[assignmentId].length + "件</small></span></div>" +
            '<div id="deleted-subs-' + i + '"></div>';
        }).join("");
      order.forEach(function (assignmentId, i) {
        renderSubmissionRows(document.getElementById("deleted-subs-" + i), groups[assignmentId]);
      });
    }).catch(function () {
      el.innerHTML = '<p class="note">削除された課題の提出を読み込めませんでした。</p>';
    });
  }
  function loadTasks() {
    var el = document.getElementById("task-list");
    if (!el) return;
    var sess = window.GakuCodeAuth.getSession();
    var myClasses = (sess && sess.claims && sess.claims.classIds) || [];
    Promise.all([window.GakuCodeDB.listAssignments(myClasses.length ? { classIds: myClasses } : null),
      window.GakuCodeDB.listMySubmissions()])
    .then(function (pair) {
      var rows;
      if (window.GakuCodeAuth.demoForced) rows = pair[0];
      else if (!myClasses.length) rows = [];
      else rows = pair[0].filter(function (a) { return myClasses.indexOf(a.classId) !== -1; });
      var mine = {};
      pair[1].forEach(function (r) { mine[r.assignmentId] = r; });
      var activeIds = {};
      rows.forEach(function (a) { activeIds[a.id] = 1; });
      var past = pair[1].filter(function (r) { return !activeIds[r.assignmentId]; });
      var pastHtml = past.length
        ? "<h2>過去の提出</h2>" + past.map(function (r) {
            return '<div class="card"><h2>' + esc(r.assignmentTitle || "(削除された課題)") + "</h2>" +
              '<p><span class="tag ok">提出済み</span>／' + esc(String(r.updatedAt || "").slice(0, 10)) + "</p>" +
              (r.teacherComment ? '<p>先生コメント：' + esc(r.teacherComment) + "</p>" : "") +
              '<pre class="output" style="white-space:pre-wrap">' + esc(r.code || "") + "</pre></div>";
          }).join("")
        : "";
      if (!rows.length) {
        el.innerHTML = '<div class="card"><p>' +
          (!myClasses.length && !window.GakuCodeAuth.demoForced
            ? "所属クラスが確認できないため、課題を表示できません。先生に確認してください。"
            : "今の課題はありません。") + "</p></div>" + pastHtml;
        return;
      }
      el.innerHTML = rows.map(function (a) {
        var sub = mine[a.id];
        var range = (a.lessonFrom || a.lessonTo)
          ? "／レッスン" + (a.lessonFrom || 1) + "〜" + (a.lessonTo || 100) : "";
        return '<div class="card"><h2>' + esc(a.title || "(無題)") + "</h2><p>" +
          (a.course === "python" ? "Python" : "Web") + esc(range) + "／期限 " + esc(a.dueDate || "-") +
          (sub ? '<br><span class="tag ok">提出済み</span>' : "") + "</p>" +
          (sub && sub.teacherComment
            ? '<p>先生コメント：' + esc(sub.teacherComment) + "</p>" : "") +
          '<label>提出するコード・文章（最大100,000文字）<textarea class="code task-code" aria-label="' + esc(a.title || "課題") + 'への提出内容" spellcheck="false" data-id="' + esc(a.id) +
          '" maxlength="100000" style="min-height:120px">' +
          esc(taskDrafts[a.id] != null ? taskDrafts[a.id] : (sub ? sub.code || "" : "")) + "</textarea></label>" +
          '<p class="char-count task-count" data-id="' + esc(a.id) + '"></p>' +
          '<p class="actions"><button type="button" class="btn task-submit" data-id="' + esc(a.id) + '">' +
          (sub ? "再提出する" : "提出する") + '</button></p><p class="msg" id="task-msg-' + esc(a.id) + '"></p></div>';
      }).join("") + pastHtml;
      el.querySelectorAll(".task-code").forEach(function (area) {
        var count = el.querySelector('.task-count[data-id="' + area.dataset.id + '"]');
        function showCount() { if (count) count.textContent = area.value.length + " / 100,000文字（下書きは画面を離れても保持されます）"; }
        showCount();
        area.oninput = function () { taskDrafts[area.dataset.id] = area.value; showCount(); };
      });
      el.querySelectorAll(".task-submit").forEach(function (b) {
        b.onclick = function () {
          var area = el.querySelector('.task-code[data-id="' + b.dataset.id + '"]');
          var msg = document.getElementById("task-msg-" + b.dataset.id);
          if (!area.value.trim()) { msg.textContent = "提出する内容を入力してください。"; return; }
          if (area.value.length > 100000) { msg.textContent = "提出内容は100,000文字以内にしてください。"; return; }
          b.disabled = true;
          var assignment = rows.filter(function (a) { return a.id === b.dataset.id; })[0] || {};
          window.GakuCodeDB.saveSubmission({ assignmentId: b.dataset.id, code: area.value,
            classId: assignment.classId || "", assignmentTitle: assignment.title || "" })
            .then(function () { delete taskDrafts[b.dataset.id]; loadTasks(); })
            .catch(function () {
              b.disabled = false;
              msg.textContent = "提出に失敗しました。下書きは保持されています。ログイン状態と通信を確認してください。";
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
  function stripComments(code, course) {
    var out = "";
    var i = 0;
    while (i < code.length) {
      var ch = code[i], next = code[i + 1] || "";
      if (course === "web" && code.slice(i, i + 4) === "<!--") {
        var endHtml = code.indexOf("-->", i + 4);
        i = endHtml === -1 ? code.length : endHtml + 3;
        continue;
      }
      if (ch === '"' || ch === "'" || (course === "web" && ch === "`")) {
        var quote = ch;
        var triple = course === "py" && code.slice(i, i + 3) === quote + quote + quote;
        if (triple) {
          var endTriple = code.indexOf(quote + quote + quote, i + 3);
          var stop = endTriple === -1 ? code.length : endTriple + 3;
          out += code.slice(i, stop); i = stop; continue;
        }
        out += ch; i += 1;
        while (i < code.length) {
          out += code[i];
          if (code[i] === "\\") { if (i + 1 < code.length) { out += code[i + 1]; i += 2; continue; } }
          if (code[i] === quote) { i += 1; break; }
          if (code[i] === "\n" && quote !== "`") { i += 1; break; }
          i += 1;
        }
        continue;
      }
      if (course === "py" && ch === "#") {
        while (i < code.length && code[i] !== "\n") i += 1;
        continue;
      }
      if (course === "web" && ch === "/" && next === "/") {
        while (i < code.length && code[i] !== "\n") i += 1;
        continue;
      }
      if (course === "web" && ch === "/" && next === "*") {
        var endBlock = code.indexOf("*/", i + 2);
        i = endBlock === -1 ? code.length : endBlock + 2;
        continue;
      }
      out += ch; i += 1;
    }
    return out;
  }
    var CODE_IN_STRING_WEB = /<\/?[a-zA-Z][^>]*>|\{[^}]*:[^}]*\}|=>|\b\w+\.\w+\s*\(|(^|\s)(let|const|var|function|for|while|return)\b[^\n]*[(:=]/;
  var CODE_IN_STRING_PY = /<\/?[a-zA-Z][^>]*>|\{\s*\w+\s*\(|=>|\b\w+\.\w+\s*\(|(^|\s)(for|while|if|return|print|def|class|import)\b[^\n]*[(:=]|^\s*[A-Za-z_]\w*\s*(\[[^\]]*\])?\s*=[^=]/;
  function judgeDecodeEscapes(s) {
    return s.replace(/\\(x[0-9a-fA-F]{2}|u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|[0-7]{1,3}|[\s\S])/g, function (m, e) {
      if (e.charAt(0) === "x") return String.fromCharCode(parseInt(e.slice(1), 16));
      if (e.charAt(0) === "u") {
        var cp = e.charAt(1) === "{" ? parseInt(e.slice(2, -1), 16) : parseInt(e.slice(1), 16);
        try { return String.fromCodePoint(cp); } catch (err) { return ""; }
      }
      if (/^[0-7]+$/.test(e)) return String.fromCharCode(parseInt(e, 8));
      var map = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", "0": "\0" };
      return Object.prototype.hasOwnProperty.call(map, e) ? map[e] : e;
    });
  }
  function judgeSuspicious(content, course) {
    if (content.indexOf("ヒント") !== -1) return true;
    var textOnly = content.replace(/<\/?[a-zA-Z][^>]*>/g, "");
    if (content.indexOf("<") !== -1 && textOnly.replace(/\s+/g, "") === "") return false;
    if ((course === "web" ? CODE_IN_STRING_WEB : CODE_IN_STRING_PY).test(content)) return true;
    return content.length > 40 && /[<>{};=()]/.test(content);
  }
  function judgeStringLiterals(src, course) {
    var lits = [], i = 0;
    while (i < src.length) {
      var ch = src.charAt(i);
      if (ch === '"' || ch === "'" || ch === "`") {
        var triple = course !== "web" && src.slice(i, i + 3) === ch + ch + ch;
        var close = triple ? ch + ch + ch : ch;
        var j = i + close.length, content = "";
        while (j < src.length) {
          if (src.charAt(j) === "\\") { content += src.slice(j, j + 2); j += 2; continue; }
          if (src.slice(j, j + close.length) === close) break;
          if (!triple && src.charAt(j) === "\n" && ch !== "`") break;
          content += src.charAt(j); j += 1;
        }
        var closed = src.slice(j, j + close.length) === close;
        lits.push({ start: i, end: closed ? j + close.length : j, quote: close,
          content: content, decoded: judgeDecodeEscapes(content), blank: false });
        i = closed ? j + close.length : j;
        continue;
      }
      i += 1;
    }
    return lits;
  }
  function judgeBlankSuspiciousStrings(src, course) {
    var lits = judgeStringLiterals(src, course);
    var spans = [];
    lits.forEach(function (lit) {
      if (judgeSuspicious(lit.decoded, course)) lit.blank = true;
    });
    function flushChain(chain) {
      if (chain.length < 2) return;
      var joined = chain.map(function (lit) { return lit.decoded; }).join("");
      if (judgeSuspicious(joined, course)) {
        chain.forEach(function (lit) { lit.blank = true; });
      }
    }
    var chain = [];
    lits.forEach(function (lit, idx) {
      if (idx === 0) { chain = [lit]; return; }
      var between = src.slice(lits[idx - 1].end, lit.start);
      var linked = /^\s*\+\s*$/.test(between)
        || (course !== "web" && /^\s+$/.test(between));
      if (linked) chain.push(lit);
      else { flushChain(chain); chain = [lit]; }
    });
    flushChain(chain);
    function litAtOrAfter(pos) {
      for (var k = 0; k < lits.length; k++) if (lits[k].start >= pos) return k;
      return -1;
    }
    function chainFrom(idx) {
      var group = [lits[idx]];
      while (idx + 1 < lits.length
        && /^\s*\+\s*$/.test(src.slice(lits[idx].end, lits[idx + 1].start))) {
        idx += 1; group.push(lits[idx]);
      }
      return group;
    }
    var m;
    var joinRe = /\.\s*join\s*\(\s*/g;
    while ((m = joinRe.exec(src)) !== null) {
      var before = src.slice(0, m.index).replace(/\s+$/, "");
      var sepIdx = litAtOrAfter(m.index + m[0].length);
      var sep = sepIdx >= 0 && lits[sepIdx].start <= m.index + m[0].length + 2
        ? lits[sepIdx].decoded : "";
      if (before.charAt(before.length - 1) === "]") {
        var open = before.lastIndexOf("[");
        if (open === -1) continue;
        var parts = lits.filter(function (lit) {
          return lit.start > open && lit.end <= m.index;
        });
        if (parts.length > 1 && judgeSuspicious(
          parts.map(function (lit) { return lit.decoded; }).join(sep), course)) {
          parts.forEach(function (lit) { lit.blank = true; });
        }
      } else if (course !== "web") {
        var rest = src.slice(m.index + m[0].length);
        var bracket = /^\s*[\[(]/.exec(rest);
        if (!bracket) continue;
        var startPos = m.index + m[0].length + bracket[0].length;
        var depth = 1, p = startPos;
        while (p < src.length && depth > 0) {
          if (src.charAt(p) === "[" || src.charAt(p) === "(") depth += 1;
          if (src.charAt(p) === "]" || src.charAt(p) === ")") depth -= 1;
          p += 1;
        }
        var inner = lits.filter(function (lit) {
          return lit.start >= startPos && lit.end < p;
        });
        var sepLit = null;
        lits.forEach(function (lit) { if (lit.end <= m.index) sepLit = lit; });
        var pySep = sepLit && /^\s*$/.test(src.slice(sepLit.end, m.index))
          ? sepLit.decoded : "";
        if (inner.length > 1 && judgeSuspicious(
          inner.map(function (lit) { return lit.decoded; }).join(pySep), course)) {
          inner.forEach(function (lit) { lit.blank = true; });
        }
      }
    }
    var encRe = /\b(atob|decodeURIComponent|unescape)\s*\(\s*/g;
    while ((m = encRe.exec(src)) !== null) {
      var argIdx = litAtOrAfter(m.index + m[0].length);
      if (argIdx < 0 || lits[argIdx].start > m.index + m[0].length + 2) continue;
      var group = chainFrom(argIdx);
      var raw = group.map(function (lit) { return lit.decoded; }).join("");
      var decoded = null;
      try {
        if (m[1] === "atob" && typeof atob === "function") {
          var bin = atob(raw.replace(/\s+/g, ""));
          try {
            decoded = decodeURIComponent(bin.split("").map(function (c) {
              return "%" + ("0" + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(""));
          } catch (e1) { decoded = bin; }
        } else if (m[1] === "decodeURIComponent") {
          decoded = decodeURIComponent(raw);
        } else {
          decoded = decodeURIComponent(raw.replace(/%u([0-9a-fA-F]{4})/g, function (mm, hex) {
            return encodeURIComponent(String.fromCharCode(parseInt(hex, 16)));
          }));
        }
      } catch (e2) { decoded = null; }
      if (decoded !== null && judgeSuspicious(decoded, course)) {
        group.forEach(function (lit) { lit.blank = true; });
      }
    }
    function numsToString(nums) {
      return nums.map(function (n) {
        try { return String.fromCodePoint(n); } catch (e) { return ""; }
      }).join("");
    }
    function parseNums(text) {
      return (text.match(/0x[0-9a-fA-F]+|\d+/g) || []).map(function (t) {
        return parseInt(t, t.slice(0, 2) === "0x" ? 16 : 10);
      });
    }
    var fccRe = /String\s*\.\s*fromCharCode\s*\(([^()]*)\)/g;
    while ((m = fccRe.exec(src)) !== null) {
      if (/^[\d\s,xa-fA-F]+$/.test(m[1])
        && judgeSuspicious(numsToString(parseNums(m[1])), course)) {
        spans.push({ start: m.index, end: m.index + m[0].length, text: '""' });
      }
    }
    if (course !== "web") {
      var chrRe = /(?:chr\s*\(\s*(?:0x[0-9a-fA-F]+|\d+)\s*\)\s*\+\s*)+chr\s*\(\s*(?:0x[0-9a-fA-F]+|\d+)\s*\)/g;
      while ((m = chrRe.exec(src)) !== null) {
        if (judgeSuspicious(numsToString(parseNums(m[0])), course)) {
          spans.push({ start: m.index, end: m.index + m[0].length, text: '""' });
        }
      }
      var mapChrRe = /join\s*\(\s*map\s*\(\s*chr\s*,\s*\[([\d\s,]+)\]\s*\)\s*\)/g;
      while ((m = mapChrRe.exec(src)) !== null) {
        if (judgeSuspicious(numsToString(parseNums(m[1])), course)) {
          spans.push({ start: m.index, end: m.index + m[0].length, text: 'join([])' });
        }
      }
      var bytesRe = /bytes\s*\(\s*\[([\d\s,]+)\]\s*\)(?:\s*\.\s*decode\s*\(\s*\))?/g;
      while ((m = bytesRe.exec(src)) !== null) {
        var bytes = parseNums(m[1]), text = null;
        try {
          text = decodeURIComponent(bytes.map(function (b) {
            return "%" + ("0" + b.toString(16)).slice(-2);
          }).join(""));
        } catch (e3) { text = numsToString(bytes); }
        if (judgeSuspicious(text, course)) {
          spans.push({ start: m.index, end: m.index + m[0].length, text: '""' });
        }
      }
    }
    // 変数を経由した組み立て: 定数として追跡できる文字列の代入・連結を
    // 順に評価し、結合結果がコード片なら寄与した文字列リテラルを除去する。
    var masked = src;
    for (var mi = lits.length - 1; mi >= 0; mi--) {
      masked = masked.slice(0, lits[mi].start) + "\u0001" + mi + "\u0002"
        + masked.slice(lits[mi].end);
    }
    var env = Object.create(null);
    var evaluatedRanges = [];
    function mergeLits(a, b) {
      var seen = {}, out = [];
      (a || []).concat(b || []).forEach(function (idx) {
        if (!seen[idx]) { seen[idx] = true; out.push(idx); }
      });
      return out;
    }
    function blankValue(v) {
      if (v && v.kind === "str" && v.lits.length
        && (v.lits.length > 1 || v.assembled)
        && judgeSuspicious(v.value, course)) {
        v.lits.forEach(function (idx) { lits[idx].blank = true; });
      }
    }
    function blankJoined(items) {
      if (!items || items.length < 2) return;
      var all = [], value = "";
      for (var k = 0; k < items.length; k++) {
        var it = items[k];
        if (!it || (it.kind !== "str" && it.kind !== "num")) return;
        value += it.kind === "num" ? String(it.value) : it.value;
        all = mergeLits(all, it.lits);
        if (value.length > 20000) value = value.slice(0, 20000);
      }
      if (all.length > 1 && judgeSuspicious(value, course)) {
        all.forEach(function (idx) { lits[idx].blank = true; });
      }
    }
    function strValue(value, litIdxs, assembled) {
      return { kind: "str", value: String(value).slice(0, 20000),
        lits: litIdxs || [], assembled: !!assembled };
    }
    function litValue(idx, isFString) {
      var lit = lits[idx];
      var value = lit.decoded, used = [idx], assembled = false, unknown = false;
      function substitute(name) {
        var v = env[name];
        if (v && (v.kind === "str" || v.kind === "num")) {
          used = mergeLits(used, v.lits); assembled = true;
          return v.kind === "num" ? String(v.value) : v.value;
        }
        unknown = true; return "";
      }
      if (lit.quote === "`") {
        value = value.replace(/\$\{\s*([A-Za-z_$][\w$]*)\s*\}/g,
          function (mm, name) { return substitute(name); });
        if (value.indexOf("${") !== -1) unknown = true;
      } else if (isFString) {
        value = value.replace(/\{\{|\}\}|\{\s*([A-Za-z_$][\w$]*)(?:![rsa])?(?::[^}]*)?\}/g,
          function (mm, name) {
            if (mm === "{{") return "{";
            if (mm === "}}") return "}";
            return substitute(name);
          });
      }
      return unknown ? null : strValue(value, used, assembled);
    }
    function pWs(p) {
      while (p.pos < p.s.length && /\s/.test(p.s.charAt(p.pos))) p.pos += 1;
    }
    var parseDepth = 0;
    function parseExpr(p) {
      if (parseDepth > 80) { p.pos += 1; return null; }
      parseDepth += 1;
      var v = parseConcat(p);
      pWs(p);
      if (p.s.charAt(p.pos) === "?" && p.s.charAt(p.pos + 1) !== "."
        && p.s.charAt(p.pos + 1) !== "?") {
        p.pos += 1;
        var a = parseExpr(p);
        pWs(p);
        if (p.s.charAt(p.pos) === ":") p.pos += 1;
        var b = parseExpr(p);
        blankValue(a); blankValue(b);
        v = null;
      }
      parseDepth -= 1;
      return v;
    }
    function parseConcat(p) {
      var seg = null, first = null, terms = 0;
      while (true) {
        var before = p.pos;
        var term = parseTerm(p);
        if (p.pos === before) break;
        terms += 1;
        if (terms === 1) first = term;
        if (term && (term.kind === "str" || term.kind === "num")) {
          var tv = term.kind === "num" ? String(term.value) : term.value;
          if (seg === null) {
            seg = strValue(tv, term.lits.slice(), term.assembled);
          } else {
            seg = strValue(seg.value + tv, mergeLits(seg.lits, term.lits), true);
          }
        } else {
          blankValue(seg); seg = null;
          if (term && term.kind === "arr") blankJoined(term.items);
          if (term && term.kind === "obj") {
            blankJoined(Object.keys(term.props).map(function (k) {
              return term.props[k];
            }));
          }
        }
        pWs(p);
        var ch = p.s.charAt(p.pos), next = p.s.charAt(p.pos + 1);
        if (ch === "+" && next !== "+" && next !== "=") { p.pos += 1; continue; }
        if (ch === "%" && seg && course !== "web") {
          var savePct = p.pos; p.pos += 1;
          var rhsPct = parseTerm(p);
          var vals = rhsPct && rhsPct.kind === "arr" ? rhsPct.items
            : rhsPct ? [rhsPct] : null;
          if (vals && vals.every(function (x) {
            return x && (x.kind === "str" || x.kind === "num");
          })) {
            var vi = 0, usedPct = seg.lits.slice();
            var formatted = seg.value.replace(/%[sdif]/g, function () {
              var x = vals[vi++]; if (!x) return "";
              usedPct = mergeLits(usedPct, x.lits);
              return x.kind === "num" ? String(x.value) : x.value;
            });
            seg = strValue(formatted, usedPct, true);
            continue;
          }
          p.pos = savePct; break;
        }
        if (ch === "*" && seg && course !== "web") {
          var saveMul = p.pos; p.pos += 1;
          var rhsMul = parseTerm(p);
          if (rhsMul && rhsMul.kind === "num" && rhsMul.value >= 0) {
            var rep = "";
            while (rep.length < 20000 && rep.length < seg.value.length * rhsMul.value) {
              rep += seg.value;
              if (!seg.value) break;
            }
            seg = strValue(rep.slice(0, seg.value.length * rhsMul.value),
              seg.lits, true);
            continue;
          }
          p.pos = saveMul; break;
        }
        break;
      }
      blankValue(seg);
      return terms === 1 ? first : seg;
    }
    function parseArgs(p) {
      var args = [];
      pWs(p);
      if (p.s.charAt(p.pos) !== "(") return args;
      p.pos += 1;
      while (p.pos < p.s.length) {
        pWs(p);
        if (p.s.charAt(p.pos) === ")") { p.pos += 1; break; }
        if (p.s.slice(p.pos, p.pos + 3) === "...") p.pos += 3;
        var kw = /^[A-Za-z_$][\w$]*\s*=(?![=>])/.exec(p.s.slice(p.pos));
        if (kw && course !== "web") p.pos += kw[0].length;
        var beforeArg = p.pos;
        var arg = parseExpr(p);
        if (p.pos === beforeArg) p.pos += 1;
        if (arg && arg.kind === "arr" && kw === null
          && p.s.slice(beforeArg, beforeArg + 3) === "...") {
          args = args.concat(arg.items);
        } else args.push(arg);
        pWs(p);
        if (p.s.charAt(p.pos) === ",") { p.pos += 1; continue; }
        if (p.s.charAt(p.pos) === ")") { p.pos += 1; break; }
        break;
      }
      return args;
    }
    function decodeCall(name, args) {
      var arg = args[0];
      if (name === "chr" && arg && arg.kind === "num") {
        try { return strValue(String.fromCodePoint(arg.value), [], true); }
        catch (e) { return null; }
      }
      if (name === "bytes" && arg && arg.kind === "arr") {
        var nums = [];
        for (var k = 0; k < arg.items.length; k++) {
          if (!arg.items[k] || arg.items[k].kind !== "num") return null;
          nums.push(arg.items[k].value);
        }
        return { kind: "bytes", nums: nums, lits: [] };
      }
      if ((name === "str" || name === "String") && arg
        && (arg.kind === "str" || arg.kind === "num")) {
        return strValue(arg.kind === "num" ? String(arg.value) : arg.value,
          arg.lits, arg.assembled);
      }
      if (!arg || arg.kind !== "str") return null;
      var decoded = null;
      try {
        if (name === "atob" && typeof atob === "function") {
          var bin = atob(arg.value.replace(/\s+/g, ""));
          try {
            decoded = decodeURIComponent(bin.split("").map(function (c) {
              return "%" + ("0" + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(""));
          } catch (e1) { decoded = bin; }
        } else if (name === "decodeURIComponent") {
          decoded = decodeURIComponent(arg.value);
        } else if (name === "unescape") {
          decoded = decodeURIComponent(arg.value.replace(/%u([0-9a-fA-F]{4})/g,
            function (mm, hex) {
              return encodeURIComponent(String.fromCharCode(parseInt(hex, 16)));
            }));
        }
      } catch (e2) { decoded = null; }
      return decoded === null ? null : strValue(decoded, arg.lits, true);
    }
    function parseTerm(p) {
      var v = parsePrimary(p);
      while (true) {
        pWs(p);
        var ch = p.s.charAt(p.pos);
        if (ch === ".") {
          var propM = /^\.\s*([A-Za-z_$][\w$]*)/.exec(p.s.slice(p.pos));
          if (!propM) break;
          var prop = propM[1];
          p.pos += propM[0].length;
          pWs(p);
          if (p.s.charAt(p.pos) === "(") {
            var args = parseArgs(p);
            v = applyMethod(v, prop, args);
          } else if (prop === "length" && v
            && (v.kind === "str" || v.kind === "arr")) {
            v = { kind: "num",
              value: v.kind === "str" ? v.value.length : v.items.length, lits: [] };
          } else if (v && v.kind === "obj"
            && Object.prototype.hasOwnProperty.call(v.props, prop)) {
            v = v.props[prop];
          } else if (p.s.charAt(p.pos) === "\u0001") {
            v = parsePrimary(p);
          } else v = null;
          continue;
        }
        if (ch === "[") {
          p.pos += 1;
          var index = parseExpr(p);
          pWs(p);
          if (p.s.charAt(p.pos) === ":") {
            while (p.pos < p.s.length && p.s.charAt(p.pos) !== "]") p.pos += 1;
            v = null;
          } else if (v && v.kind === "arr" && index && index.kind === "num") {
            v = v.items[index.value] || null;
          } else if (v && v.kind === "obj" && index && index.kind === "str") {
            v = v.props[index.value] || null;
          } else if (v && v.kind === "str" && index && index.kind === "num") {
            v = strValue(v.value.charAt(index.value), v.lits, true);
          } else v = null;
          pWs(p);
          if (p.s.charAt(p.pos) === "]") p.pos += 1;
          continue;
        }
        if (ch === "(") {
          var callArgs = parseArgs(p);
          if (v && v.name) {
            var decoded = decodeCall(v.name, callArgs);
            if (decoded) { v = decoded; continue; }
          }
          blankJoined(callArgs);
          v = null;
          continue;
        }
        if (ch === "\u0001" && v && v.name) { v = parsePrimary(p); continue; }
        break;
      }
      return v;
    }
    function applyMethod(v, prop, args) {
      var a0 = args[0];
      if (prop === "join") {
        var items = null, sep = null;
        if (v && v.kind === "arr") {
          items = v.items;
          sep = a0 && a0.kind === "str" ? a0
            : a0 === undefined ? strValue(",", [], false) : null;
        } else if (v && v.kind === "str" && a0 && a0.kind === "arr") {
          items = a0.items; sep = v;
        }
        if (items && sep && items.every(function (x) {
          return x && (x.kind === "str" || x.kind === "num");
        })) {
          var used = sep.lits.slice();
          var joined = items.map(function (x) {
            used = mergeLits(used, x.lits);
            return x.kind === "num" ? String(x.value) : x.value;
          }).join(sep.value);
          var out = strValue(joined, used, true);
          blankValue(out);
          return out;
        }
        return null;
      }
      if (prop === "concat" && v && v.kind === "str"
        && args.every(function (x) { return x && x.kind === "str"; })) {
        var usedC = v.lits.slice(), valueC = v.value;
        args.forEach(function (x) {
          valueC += x.value; usedC = mergeLits(usedC, x.lits);
        });
        var outC = strValue(valueC, usedC, true);
        blankValue(outC);
        return outC;
      }
      if ((prop === "slice" || prop === "substring" || prop === "substr")
        && v && v.kind === "str" && a0 && a0.kind === "num") {
        var end = args[1] && args[1].kind === "num" ? args[1].value : undefined;
        var sliced = prop === "substr"
          ? v.value.substr(a0.value, end) : v.value.slice(a0.value, end);
        return strValue(sliced, v.lits, true);
      }
      if (prop === "repeat" && v && v.kind === "str"
        && a0 && a0.kind === "num" && a0.value >= 0) {
        var rep = "";
        while (rep.length < 20000 && rep.length < v.value.length * a0.value) {
          rep += v.value;
          if (!v.value) break;
        }
        return strValue(rep.slice(0, v.value.length * a0.value), v.lits, true);
      }
      if ((prop === "replace" || prop === "replaceAll") && v && v.kind === "str"
        && a0 && a0.kind === "str" && args[1] && args[1].kind === "str") {
        var replaced = prop === "replaceAll"
          ? v.value.split(a0.value).join(args[1].value)
          : v.value.replace(a0.value, args[1].value);
        return strValue(replaced,
          mergeLits(v.lits, mergeLits(a0.lits, args[1].lits)), true);
      }
      if (prop === "format" && v && v.kind === "str") {
        var usedF = v.lits.slice(), okF = true;
        var formatted = v.value.replace(/\{(\d*)\}/g, function (mm, num) {
          var x = args[num === "" ? 0 : Number(num)];
          if (!x || (x.kind !== "str" && x.kind !== "num")) { okF = false; return ""; }
          usedF = mergeLits(usedF, x.lits);
          return x.kind === "num" ? String(x.value) : x.value;
        });
        if (!okF) return null;
        var outF = strValue(formatted, usedF, true);
        blankValue(outF);
        return outF;
      }
      if (prop === "decode" && v && v.kind === "bytes") {
        var text = null;
        try {
          text = decodeURIComponent(v.nums.map(function (b) {
            return "%" + ("0" + b.toString(16)).slice(-2);
          }).join(""));
        } catch (e) {
          text = v.nums.map(function (b) {
            try { return String.fromCodePoint(b); } catch (e2) { return ""; }
          }).join("");
        }
        return strValue(text, v.lits, true);
      }
      if (prop === "fromCharCode" && v && v.name === "String"
        && args.every(function (x) { return x && x.kind === "num"; })) {
        return strValue(args.map(function (x) {
          try { return String.fromCodePoint(x.value); } catch (e) { return ""; }
        }).join(""), [], true);
      }
      blankJoined(args);
      return null;
    }
    function parsePrimary(p) {
      pWs(p);
      var rest = p.s.slice(p.pos);
      var litM = /^\u0001(\d+)\u0002/.exec(rest);
      if (litM) {
        p.pos += litM[0].length;
        return litValue(Number(litM[1]), false);
      }
      if (rest.slice(0, 3) === "...") {
        p.pos += 3;
        return parseTerm(p);
      }
      var numM = /^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)/.exec(rest);
      if (numM) {
        p.pos += numM[0].length;
        return { kind: "num", value: Number(numM[0]), lits: [] };
      }
      var idM = /^[A-Za-z_$][\w$]*/.exec(rest);
      if (idM) {
        var name = idM[0];
        var after = rest.slice(name.length);
        var prefixLit = /^\u0001(\d+)\u0002/.exec(after);
        if (prefixLit && /^[fFrRbB]+$/.test(name)) {
          p.pos += name.length + prefixLit[0].length;
          return litValue(Number(prefixLit[1]), /[fF]/.test(name));
        }
        p.pos += name.length;
        if (name === "true" || name === "false") return strValue(name, [], false);
        if (name === "null" || name === "None" || name === "undefined") return null;
        var known = Object.prototype.hasOwnProperty.call(env, name)
          ? env[name] : null;
        if (known && known.kind === "str") {
          return { kind: "str", value: known.value, lits: known.lits.slice(),
            assembled: known.assembled, name: name };
        }
        if (known) return { kind: known.kind, items: known.items,
          props: known.props, nums: known.nums, lits: known.lits, name: name };
        return { kind: "unknown", name: name, lits: [] };
      }
      var ch = rest.charAt(0);
      if (ch === "(") {
        p.pos += 1;
        var inner = parseExpr(p);
        pWs(p);
        if (p.s.charAt(p.pos) === ",") {
          var tuple = [inner];
          while (p.s.charAt(p.pos) === ",") {
            p.pos += 1; pWs(p);
            if (p.s.charAt(p.pos) === ")") break;
            tuple.push(parseExpr(p)); pWs(p);
          }
          if (p.s.charAt(p.pos) === ")") p.pos += 1;
          return { kind: "arr", items: tuple, lits: [] };
        }
        if (p.s.charAt(p.pos) === ")") p.pos += 1;
        return inner;
      }
      if (ch === "[") {
        p.pos += 1;
        var items = [];
        while (p.pos < p.s.length) {
          pWs(p);
          if (p.s.charAt(p.pos) === "]") { p.pos += 1; break; }
          var spread = p.s.slice(p.pos, p.pos + 3) === "...";
          var beforeItem = p.pos;
          var item = parseExpr(p);
          if (p.pos === beforeItem) p.pos += 1;
          if (spread && item && item.kind === "arr") items = items.concat(item.items);
          else items.push(item);
          pWs(p);
          if (p.s.charAt(p.pos) === ",") { p.pos += 1; continue; }
          if (p.s.charAt(p.pos) === "]") { p.pos += 1; break; }
          break;
        }
        blankJoined(items);
        return { kind: "arr", items: items, lits: [] };
      }
      if (ch === "{") {
        p.pos += 1;
        var props = {}, setItems = [], isSet = false;
        while (p.pos < p.s.length) {
          pWs(p);
          if (p.s.charAt(p.pos) === "}") { p.pos += 1; break; }
          if (p.s.slice(p.pos, p.pos + 3) === "...") {
            p.pos += 3;
            var spreadObj = parseExpr(p);
            if (spreadObj && spreadObj.kind === "obj") {
              Object.keys(spreadObj.props).forEach(function (k) {
                props[k] = spreadObj.props[k];
              });
            }
          } else {
            var keyM = /^(?:\u0001(\d+)\u0002|[A-Za-z_$][\w$]*|\d+)/.exec(p.s.slice(p.pos));
            var key = null;
            if (keyM) {
              key = keyM[1] !== undefined ? lits[Number(keyM[1])].decoded : keyM[0];
              p.pos += keyM[0].length;
            }
            pWs(p);
            if (p.s.charAt(p.pos) === ":") {
              p.pos += 1;
              props[key] = parseExpr(p);
            } else if (key !== null) {
              var shorthand = Object.prototype.hasOwnProperty.call(env, key)
                ? env[key] : null;
              if (shorthand) props[key] = shorthand;
              else { isSet = true; setItems.push(shorthand); }
            } else {
              var beforeEntry = p.pos;
              setItems.push(parseExpr(p));
              if (p.pos === beforeEntry) p.pos += 1;
              isSet = true;
            }
          }
          pWs(p);
          if (p.s.charAt(p.pos) === ",") { p.pos += 1; continue; }
          if (p.s.charAt(p.pos) === "}") { p.pos += 1; break; }
          break;
        }
        if (isSet && !Object.keys(props).length) {
          blankJoined(setItems);
          return { kind: "arr", items: setItems, lits: [] };
        }
        blankJoined(Object.keys(props).map(function (k) { return props[k]; }));
        return { kind: "obj", props: props, lits: [] };
      }
      if (ch === "-" || ch === "!") {
        p.pos += 1;
        var operand = parseTerm(p);
        if (ch === "-" && operand && operand.kind === "num") {
          return { kind: "num", value: -operand.value, lits: [] };
        }
        return null;
      }
      return null;
    }
    function inEvaluated(pos) {
      return evaluatedRanges.some(function (r) { return pos >= r[0] && pos < r[1]; });
    }
    function setEnv(name, value) {
      if (value && value.kind !== "unknown") env[name] = value;
      else delete env[name];
    }
    var events = [], em;
    var specialRe = /(?:\b(?:let|var|const)\s+)?(\[[^\]]*\]|\{[^}]*\}|[A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*)+)\s*=(?![=>])/g;
    while ((em = specialRe.exec(masked)) !== null) {
      if (em[1].charAt(0) === "[" || em[1].charAt(0) === "{"
        || em[1].indexOf(",") !== -1) {
        events.push({ type: "special", index: em.index, lhs: em[1],
          rhs: em.index + em[0].length });
      }
    }
    var assignRe = /(?:^|[;{\n,(]|\b(?:let|var|const)\s+)([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])/g;
    while ((em = assignRe.exec(masked)) !== null) {
      events.push({ type: "assign", index: em.index + em[0].indexOf(em[1]),
        name: em[1], op: em[2], rhs: em.index + em[0].length });
    }
    var memberRe = /([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*([^\]]+)\])\s*(\+?=)(?![=>])/g;
    while ((em = memberRe.exec(masked)) !== null) {
      events.push({ type: "member", index: em.index, name: em[1],
        prop: em[2] || null, indexExpr: em[3] || null, op: em[4],
        rhs: em.index + em[0].length });
    }
    var pushRe = /([A-Za-z_$][\w$]*)\s*\.\s*(push|append|unshift|extend|insert)\s*\(/g;
    while ((em = pushRe.exec(masked)) !== null) {
      events.push({ type: "push", index: em.index, name: em[1], method: em[2],
        rhs: em.index + em[0].length - 1 });
    }
    var paramRe = /\bfunction\s*(?:[A-Za-z_$][\w$]*)?\s*\(([^()]*)\)|\(([^()]*)\)\s*=>|([A-Za-z_$][\w$]*)\s*=>|\bfor\s*\(\s*(?:let|var|const)?\s*([A-Za-z_$][\w$]*)\s+(?:of|in)\b|^\s*for\s+([A-Za-z_$][\w$]*)\s+in\b/gm;
    while ((em = paramRe.exec(masked)) !== null) {
      var params = em[1] !== undefined ? em[1] : em[2] !== undefined ? em[2]
        : em[3] || em[4] || em[5] || "";
      events.push({ type: "params", index: em.index,
        names: params.split(",").map(function (s) {
          var mm = /[A-Za-z_$][\w$]*/.exec(s.trim().replace(/^\.\.\./, ""));
          return mm ? mm[0] : null;
        }).filter(Boolean) });
    }
    var declRe = /\b(?:let|var|const)\s+([A-Za-z_$][\w$]*)\s*(?=[;,)\n])/g;
    while ((em = declRe.exec(masked)) !== null) {
      events.push({ type: "params", index: em.index, names: [em[1]] });
    }
    var callRe = /([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)?)\s*\(/g;
    while ((em = callRe.exec(masked)) !== null) {
      if (/^(if|for|while|switch|catch|function|return|typeof|new)$/.test(em[1])) continue;
      events.push({ type: "expr", index: em.index });
    }
    var concatRe = /(?:\u0001\d+\u0002|[A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\[[^\]]*\])?)\s*\+(?![+=])/g;
    while ((em = concatRe.exec(masked)) !== null) {
      events.push({ type: "expr", index: em.index });
    }
    var placeholderRe = /\u0001(\d+)\u0002/g;
    while ((em = placeholderRe.exec(masked)) !== null) {
      var plit = lits[Number(em[1])];
      if ((plit.quote === "`" && plit.decoded.indexOf("${") !== -1)
        || (em.index > 0 && /[fF]/.test(masked.charAt(em.index - 1))
          && plit.decoded.indexOf("{") !== -1)) {
        events.push({ type: "expr",
          index: em.index > 0 && /[fF]/.test(masked.charAt(em.index - 1))
            ? em.index - 1 : em.index });
      }
    }
    events.sort(function (a, b) { return a.index - b.index; });
    events.forEach(function (ev) {
      if (ev.type === "params") {
        ev.names.forEach(function (n) { delete env[n]; });
        return;
      }
      if (ev.type !== "special" && inEvaluated(ev.index)) return;
      if (ev.type === "expr") {
        var ep = { s: masked, pos: ev.index };
        parseExpr(ep);
        if (ep.pos > ev.index) evaluatedRanges.push([ev.index, ep.pos]);
        return;
      }
      if (ev.type === "push") {
        var pp = { s: masked, pos: ev.rhs };
        var pargs = parseArgs(pp);
        evaluatedRanges.push([ev.index, pp.pos]);
        var target = env[ev.name];
        if (target && target.kind === "arr") {
          if (ev.method === "extend" && pargs[0] && pargs[0].kind === "arr") {
            target.items = target.items.concat(pargs[0].items);
          } else if (ev.method === "insert" && pargs[1]) {
            var at = pargs[0] && pargs[0].kind === "num" ? pargs[0].value : 0;
            target.items.splice(at, 0, pargs[1]);
          } else if (ev.method === "unshift") {
            target.items = pargs.concat(target.items);
          } else {
            target.items = target.items.concat(pargs);
          }
          blankJoined(target.items);
        }
        return;
      }
      if (ev.type === "special") {
        var sp = { s: masked, pos: ev.rhs };
        var rhsVal = parseExpr(sp);
        var rhsList = null;
        var savePos = sp.pos;
        pWs(sp);
        if (masked.charAt(sp.pos) === ",") {
          rhsList = [rhsVal];
          while (masked.charAt(sp.pos) === ",") {
            sp.pos += 1;
            rhsList.push(parseExpr(sp));
            pWs(sp);
          }
        } else sp.pos = savePos;
        evaluatedRanges.push([ev.index, sp.pos]);
        var lhs = ev.lhs.trim();
        if (lhs.charAt(0) === "[") {
          var names = lhs.slice(1, -1).split(",").map(function (s) {
            var mm = /[A-Za-z_$][\w$]*/.exec(s);
            return mm ? mm[0] : null;
          });
          names.forEach(function (n, i) {
            if (n) setEnv(n, rhsVal && rhsVal.kind === "arr"
              ? rhsVal.items[i] : null);
          });
        } else if (lhs.charAt(0) === "{") {
          lhs.slice(1, -1).split(",").forEach(function (part) {
            var kv = part.split(":");
            var key = (kv[0] || "").trim();
            var aliasM = /[A-Za-z_$][\w$]*/.exec(kv[1] || kv[0] || "");
            if (aliasM) setEnv(aliasM[0],
              rhsVal && rhsVal.kind === "obj" ? rhsVal.props[key] : null);
          });
        } else {
          var tupleNames = lhs.split(",").map(function (s) { return s.trim(); });
          var values = rhsList || (rhsVal && rhsVal.kind === "arr"
            ? rhsVal.items : null);
          tupleNames.forEach(function (n, i) {
            setEnv(n, values ? values[i] : null);
          });
        }
        return;
      }
      var namesToSet = ev.type === "assign" ? [ev.name] : [];
      var rhsStart = ev.rhs;
      if (ev.type === "assign" && ev.op === "=") {
        var chainM;
        while ((chainM = /^\s*([A-Za-z_$][\w$]*)\s*=(?![=>])/
          .exec(masked.slice(rhsStart))) !== null) {
          namesToSet.push(chainM[1]);
          rhsStart += chainM[0].length;
        }
      }
      var ap = { s: masked, pos: rhsStart };
      var value = parseExpr(ap);
      evaluatedRanges.push([ev.index, ap.pos]);
      if (ev.type === "member") {
        var base = env[ev.name];
        var key2 = ev.prop;
        if (key2 === null && ev.indexExpr !== null) {
          var ip = { s: ev.indexExpr, pos: 0 };
          var indexVal = parseExpr(ip);
          key2 = indexVal && (indexVal.kind === "str" || indexVal.kind === "num")
            ? indexVal.value : null;
        }
        if (base && key2 !== null && value) {
          var existing = base.kind === "arr" ? base.items[key2]
            : base.kind === "obj" ? base.props[key2] : null;
          if (ev.op === "+=" && existing && existing.kind === "str"
            && (value.kind === "str" || value.kind === "num")) {
            value = strValue(existing.value
              + (value.kind === "num" ? String(value.value) : value.value),
              mergeLits(existing.lits, value.lits), true);
            blankValue(value);
          }
          if (base.kind === "arr" && typeof key2 === "number") {
            base.items[key2] = value;
            blankJoined(base.items);
          } else if (base.kind === "obj") {
            base.props[key2] = value;
            blankJoined(Object.keys(base.props).map(function (k) {
              return base.props[k];
            }));
          }
        }
        return;
      }
      if (ev.op === "+=") {
        var old = env[ev.name];
        if (old && old.kind === "str" && value
          && (value.kind === "str" || value.kind === "num")) {
          value = strValue(old.value
            + (value.kind === "num" ? String(value.value) : value.value),
            mergeLits(old.lits, value.lits), true);
          blankValue(value);
        } else if (old && old.kind === "arr" && value && value.kind === "arr") {
          value = { kind: "arr", items: old.items.concat(value.items), lits: [] };
          blankJoined(value.items);
        } else if (old && old.kind === "num" && value && value.kind === "num") {
          value = { kind: "num", value: old.value + value.value, lits: [] };
        } else value = null;
      }
      namesToSet.forEach(function (n) { setEnv(n, value); });
    });
    lits.forEach(function (lit) {
      if (!lit.blank || !/^data:/i.test(lit.content)) return;
      var before = src.slice(Math.max(0, lit.start - 40), lit.start);
      if (/href\s*=\s*$|@import\s+(?:url\(\s*)?$/i.test(before)) {
        lit.blank = false;
      }
    });
    function cssVarLike(content) {
      var text = content.trim();
      if (/[<>]/.test(text) || text.indexOf("ヒント") !== -1) return false;
      if (/^var\(--[\w$\-{}]+(?:\s*,[^<>]*)?\)$/.test(text)) return true;
      var decls = [];
      var declRe = /(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+)/g, dm;
      while ((dm = declRe.exec(text)) !== null) {
        decls.push({ prop: dm[1], value: dm[2] });
      }
      if (!decls.length) return false;
      if (!decls.every(function (decl) {
        return decl.prop.indexOf("--") === 0
          || /var\(--/.test(decl.value);
      })) return false;
      var rest = text.replace(/(--[\w-]+|[a-z-]+)\s*:\s*[^;{}]+/g, "")
        .replace(/[\s;{}]/g, "");
      return /^[\w\-\.#:*\[\]="'(),>+~]*$/.test(rest)
        && !/[\u3040-\u30ff\u3400-\u9fff]/.test(rest);
    }
    lits.forEach(function (lit, idx) {
      if (!lit.blank) return;
      var content = lit.decoded;
      if (/[<>]/.test(content) || content.indexOf("ヒント") !== -1) return;
      var before = src.slice(Math.max(0, lit.start - 160), lit.start);
      var styleAttr = /<[^>]*\bstyle\s*=\s*$/.test(before);
      var jsStyle = /(?:\.style\.[\w$]+\s*\+?=|setProperty\(\s*['"]--[\w-]+['"]\s*,|setAttribute\(\s*['"]style['"]\s*,)\s*$/
        .test(before);
      var textContentCss = /\.textContent\s*\+?=\s*$/.test(before)
        && /^[^{}]+\{[^}]*\}$/.test(content.trim())
        && !/[\u3040-\u30ff\u3400-\u9fff]/.test(content);
      var chainPart = idx > 0 && !lits[idx - 1].blank
        && /^\s*\+\s*$/.test(src.slice(lits[idx - 1].end, lit.start));
      if (styleAttr || jsStyle || textContentCss || chainPart
        || cssVarLike(content)) {
        lit.blank = false;
      }
    });
    var edits = spans.slice();
    lits.forEach(function (lit) {
      if (lit.blank) {
        edits.push({ start: lit.start, end: lit.end,
          text: lit.quote + lit.quote });
      }
    });
    edits.sort(function (a, b) { return b.start - a.start; });
    var out = src, lastStart = Infinity;
    edits.forEach(function (edit) {
      if (edit.end > lastStart) return;
      out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
      lastStart = edit.start;
    });
    return out;
  }
  function judgeParseDecls(text) {
    var decls = {};
    text.split(";").forEach(function (part) {
      var idx = part.indexOf(":");
      if (idx === -1) return;
      var rawProp = part.slice(0, idx).trim();
      var prop = rawProp.indexOf("--") === 0 ? rawProp : rawProp.toLowerCase();
      var names = [];
      var protectedValue = part.slice(idx + 1).trim().replace(
        /var\(\s*(--[\w-]+)/gi, function (match, name) {
          names.push(name);
          return "var(\u0002" + (names.length - 1) + "\u0003";
        });
      var value = protectedValue.toLowerCase().replace(
        /\u0002(\d+)\u0003/g, function (match, i) { return names[Number(i)]; });
      var important = /!important\s*$/.test(value);
      value = value.replace(/!important\s*$/, "").trim();
      if (prop) decls[prop] = { value: value, important: important };
    });
    return decls;
  }
  function judgeKnownCssProp(prop) {
    if (!prop) return false;
    if (prop.indexOf("--") === 0) return true;
    prop = prop.replace(/^-(webkit|moz|ms|o)-/, "");
    if (!judgeKnownCssProp.set) {
      judgeKnownCssProp.set = {};
      ["accent-color", "additive-symbols", "align-content", "align-items", "align-self",
      "align-tracks", "alignment-baseline", "all", "anchor-name", "anchor-scope", "animation",
      "animation-composition", "animation-delay", "animation-direction", "animation-duration",
      "animation-fill-mode", "animation-iteration-count", "animation-name", "animation-play-state",
      "animation-range", "animation-range-end", "animation-range-start", "animation-timeline",
      "animation-timing-function", "appearance", "ascent-override", "aspect-ratio", "azimuth",
      "backdrop-filter", "backface-visibility", "background", "background-attachment",
      "background-blend-mode", "background-clip", "background-color", "background-image",
      "background-origin", "background-position", "background-repeat", "background-size",
      "baseline-shift", "baseline-source", "bleed", "block-overflow", "block-size",
      "bookmark-label", "bookmark-level", "bookmark-state", "border", "border-block",
      "border-block-color", "border-block-end", "border-block-end-color", "border-block-end-style",
      "border-block-end-width", "border-block-start", "border-block-start-color",
      "border-block-start-style", "border-block-start-width", "border-block-style",
      "border-block-width", "border-bottom", "border-bottom-color", "border-bottom-left-radius",
      "border-bottom-right-radius", "border-bottom-style", "border-bottom-width",
      "border-collapse", "border-color", "border-end-end-radius", "border-end-start-radius",
      "border-image", "border-image-outset", "border-image-repeat", "border-image-slice",
      "border-image-source", "border-image-width", "border-inline", "border-inline-color",
      "border-inline-end", "border-inline-end-color", "border-inline-end-style",
      "border-inline-end-width", "border-inline-start", "border-inline-start-color",
      "border-inline-start-style", "border-inline-start-width", "border-inline-style",
      "border-inline-width", "border-left", "border-left-color", "border-left-style",
      "border-left-width", "border-radius", "border-right", "border-right-color",
      "border-right-style", "border-right-width", "border-spacing", "border-start-end-radius",
      "border-start-start-radius", "border-style", "border-top", "border-top-color",
      "border-top-left-radius", "border-top-right-radius", "border-top-style", "border-top-width",
      "border-width", "bottom", "box-align", "box-decoration-break", "box-flex", "box-lines",
      "box-ordinal-group", "box-orient", "box-pack", "box-shadow", "box-sizing", "break-after",
      "break-before", "break-inside", "caption-side", "caret", "caret-animation", "caret-color",
      "caret-shape", "clear", "clip", "clip-path", "clip-rule", "color", "color-adjust",
      "color-interpolation", "color-interpolation-filters", "color-mix", "color-scheme",
      "column-count", "column-fill", "column-gap", "column-rule", "column-rule-color",
      "column-rule-style", "column-rule-width", "column-span", "column-width", "columns",
      "contain", "contain-intrinsic-block-size", "contain-intrinsic-height",
      "contain-intrinsic-inline-size", "contain-intrinsic-size", "contain-intrinsic-width",
      "container", "container-name", "container-type", "content", "content-visibility",
      "corner-shape", "counter-increment", "counter-reset", "counter-set", "cue", "cue-after",
      "cue-before", "cursor", "cx", "cy", "d", "descent-override", "direction", "display",
      "dominant-baseline", "dynamic-range-limit", "elevation", "empty-cells", "fallback",
      "field-sizing", "fill", "fill-opacity", "fill-rule", "filter", "flex", "flex-basis",
      "flex-direction", "flex-flow", "flex-grow", "flex-shrink", "flex-wrap", "float",
      "flood-color", "flood-opacity", "flow-from", "flow-into", "font", "font-display",
      "font-family", "font-feature-settings", "font-kerning", "font-language-override",
      "font-named-instance", "font-optical-sizing", "font-palette", "font-size",
      "font-size-adjust", "font-stretch", "font-style", "font-synthesis",
      "font-synthesis-position", "font-synthesis-small-caps", "font-synthesis-style",
      "font-synthesis-weight", "font-variant", "font-variant-alternates", "font-variant-caps",
      "font-variant-east-asian", "font-variant-ligatures", "font-variant-numeric",
      "font-variant-position", "font-variation-settings", "font-weight", "font-width",
      "footnote-display", "footnote-policy", "forced-color-adjust", "gap", "grid", "grid-area",
      "grid-auto-columns", "grid-auto-flow", "grid-auto-rows", "grid-column", "grid-column-end",
      "grid-column-start", "grid-row", "grid-row-end", "grid-row-start", "grid-template",
      "grid-template-areas", "grid-template-columns", "grid-template-rows", "hanging-punctuation",
      "height", "hyphenate-character", "hyphenate-limit-chars", "hyphens", "image-orientation",
      "image-rendering", "image-resolution", "inherits", "initial-letter", "initial-letter-align",
      "initial-value", "inline-size", "input-security", "inset", "inset-area", "inset-block",
      "inset-block-end", "inset-block-start", "inset-inline", "inset-inline-end",
      "inset-inline-start", "interest-delay", "interest-delay-end", "interest-delay-start",
      "interpolate-size", "isolation", "justify-content", "justify-self", "justify-tracks",
      "kerning", "left", "letter-spacing", "lighting-color", "line-break", "line-clamp",
      "line-gap-override", "line-height", "line-height-step", "list-style", "list-style-image",
      "list-style-position", "list-style-type", "margin", "margin-block", "margin-block-end",
      "margin-block-start", "margin-bottom", "margin-inline", "margin-inline-end",
      "margin-inline-start", "margin-left", "margin-right", "margin-top", "margin-trim", "marker",
      "marker-end", "marker-mid", "marker-side", "marker-start", "marks", "mask", "mask-border",
      "mask-clip", "mask-composite", "mask-image", "mask-mode", "mask-origin", "mask-position",
      "mask-repeat", "mask-size", "mask-type", "masonry-auto-flow", "math-depth", "math-shift",
      "math-style", "max-block-size", "max-height", "max-inline-size", "max-lines", "max-width",
      "min-block-size", "min-height", "min-inline-size", "min-width", "mix-blend-mode", "negative",
      "object-fit", "object-position", "object-view-box", "offset", "offset-anchor",
      "offset-block-end", "offset-block-start", "offset-distance", "offset-inline-end",
      "offset-inline-start", "offset-path", "offset-position", "offset-rotate", "opacity", "order",
      "orphans", "outline", "outline-color", "outline-offset", "outline-style", "outline-width",
      "overflow", "overflow-anchor", "overflow-block", "overflow-clip-margin",
      "overflow-clip-margin-block", "overflow-clip-margin-inline", "overflow-inline",
      "overflow-wrap", "overflow-x", "overflow-y", "overscroll-behavior",
      "overscroll-behavior-block", "overscroll-behavior-inline", "overscroll-behavior-x",
      "overscroll-behavior-y", "pad", "padding", "padding-block", "padding-block-end",
      "padding-block-start", "padding-bottom", "padding-inline", "padding-inline-end",
      "padding-inline-start", "padding-left", "padding-right", "padding-top", "page",
      "page-break-after", "page-break-before", "page-break-inside", "paint-order", "pause",
      "pause-after", "pause-before", "perspective", "perspective-origin", "pitch", "pitch-range",
      "place-content", "place-items", "place-self", "pointer-events", "position",
      "position-anchor", "position-area", "position-try", "position-try-fallbacks",
      "position-try-order", "position-visibility", "prefix", "print-color-adjust", "quotes", "r",
      "range", "reading-flow", "reading-order", "region-fragment", "resize", "rest", "rest-after",
      "rest-before", "richness", "right", "rotate", "row-gap", "ruby-align", "ruby-position", "rx",
      "ry", "scale", "scroll-behavior", "scroll-initial-target", "scroll-margin",
      "scroll-margin-block", "scroll-margin-block-end", "scroll-margin-block-start",
      "scroll-margin-bottom", "scroll-margin-inline", "scroll-margin-inline-end",
      "scroll-margin-inline-start", "scroll-margin-left", "scroll-margin-right",
      "scroll-margin-top", "scroll-marker-group", "scroll-padding", "scroll-padding-block",
      "scroll-padding-block-end", "scroll-padding-block-start", "scroll-padding-bottom",
      "scroll-padding-inline", "scroll-padding-inline-end", "scroll-padding-inline-start",
      "scroll-padding-left", "scroll-padding-right", "scroll-padding-top", "scroll-snap-align",
      "scroll-snap-stop", "scroll-snap-type", "scroll-target-group", "scroll-timeline",
      "scroll-timeline-axis", "scroll-timeline-name", "scrollbar-color", "scrollbar-gutter",
      "scrollbar-width", "shape-image-threshold", "shape-inside", "shape-margin", "shape-outside",
      "shape-rendering", "size", "size-adjust", "speak", "speak-as", "speak-header",
      "speak-numeral", "speak-punctuation", "speech-rate", "src", "stop-color", "stop-opacity",
      "stress", "string-set", "stroke", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap",
      "stroke-linejoin", "stroke-miterlimit", "stroke-opacity", "stroke-width", "suffix",
      "symbols", "syntax", "system", "tab-size", "table-layout", "tap-highlight-color",
      "text-align", "text-align-last", "text-anchor", "text-autospace", "text-box",
      "text-box-edge", "text-box-trim", "text-combine-upright", "text-decoration",
      "text-decoration-color", "text-decoration-line", "text-decoration-skip",
      "text-decoration-skip-ink", "text-decoration-style", "text-decoration-thickness",
      "text-emphasis", "text-emphasis-color", "text-emphasis-position", "text-emphasis-style",
      "text-fill-color", "text-highlight", "text-indent", "text-justify", "text-orientation",
      "text-overflow", "text-rendering", "text-shadow", "text-size-adjust", "text-spacing",
      "text-spacing-trim", "text-stroke", "text-stroke-color", "text-stroke-width",
      "text-transform", "text-underline-offset", "text-underline-position", "text-wrap",
      "text-wrap-mode", "text-wrap-style", "timeline-scope", "top", "touch-action", "transform",
      "transform-box", "transform-origin", "transform-style", "transition", "transition-delay",
      "transition-duration", "transition-property", "transition-timing-function", "translate",
      "unicode-bidi", "unicode-range", "user-modify", "user-select", "vector-effect",
      "vertical-align", "view-timeline", "view-timeline-axis", "view-timeline-inset",
      "view-timeline-name", "view-transition-class", "view-transition-group",
      "view-transition-name", "visibility", "voice-balance", "voice-family", "voice-pitch",
      "voice-range", "voice-rate", "voice-stress", "voice-volume", "white-space",
      "white-space-collapse", "widows", "width", "will-change", "word-break", "word-spacing",
      "word-wrap", "wrap-flow", "wrap-through", "writing-mode", "x", "y", "z-index", "zoom"]
        .forEach(function (p) { judgeKnownCssProp.set[p] = true; });
    }
    return !!judgeKnownCssProp.set[prop];
  }
  var JUDGE_UNKNOWN_VALUE = "\u0001unknown";
  function judgeNormalizeCssValue(value) {
    var names = [];
    var protectedValue = String(value).replace(/var\(\s*(--[\w-]+)/gi,
      function (m, name) { names.push(name); return "var(\u0002" + (names.length - 1) + "\u0003"; });
    return protectedValue.toLowerCase().replace(/\u0002(\d+)\u0003/g,
      function (m, i) { return names[Number(i)]; });
  }
  function judgeCloneCustoms(map) {
    var out = {};
    Object.keys(map || {}).forEach(function (name) {
      if (name.indexOf("--") === 0) out[name] = map[name].slice();
    });
    return out;
  }
  function judgeAddCustom(map, name, value) {
    if (!map[name]) map[name] = [];
    if (map[name].indexOf(value) === -1) map[name].push(value);
  }
  function judgeAddCustomMap(map, other) {
    Object.keys(other || {}).forEach(function (name) {
      if (name.indexOf("--") !== 0) return;
      other[name].forEach(function (value) { judgeAddCustom(map, name, value); });
    });
    return map;
  }
  function judgeMergeCustoms(base, decls, addOnly) {
    var map = judgeCloneCustoms(base);
    Object.keys(decls || {}).forEach(function (prop) {
      if (prop.indexOf("--") !== 0) return;
      var value = decls[prop].value.trim();
      if (["inherit", "unset", "revert", "revert-layer"].indexOf(value) !== -1) return;
      var resolved = value === "initial" ? null : value;
      if (addOnly) judgeAddCustom(map, prop, resolved);
      else map[prop] = [resolved];
    });
    return map;
  }
  function judgeResolveVars(value, customs, depth, seen) {
    if (depth > 256) return [null];
    var start = -1, searchFrom = 0;
    while (searchFrom < value.length) {
      var idx = value.toLowerCase().indexOf("var(", searchFrom);
      if (idx === -1) break;
      var before = idx === 0 ? "" : value.charAt(idx - 1);
      if (!/[\w-]/.test(before)) { start = idx; break; }
      searchFrom = idx + 4;
    }
    if (start === -1) return [value];
    var open = start + 3, parenDepth = 0, end = -1, quote = "";
    for (var i = open; i < value.length; i++) {
      var ch = value.charAt(i);
      if (quote) { if (ch === quote && value.charAt(i - 1) !== "\\") quote = ""; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === "(") parenDepth += 1;
      if (ch === ")") { parenDepth -= 1; if (parenDepth === 0) { end = i; break; } }
    }
    if (end === -1) return [null];
    var inner = value.slice(open + 1, end);
    var comma = -1;
    parenDepth = 0; quote = "";
    for (var j = 0; j < inner.length; j++) {
      var c2 = inner.charAt(j);
      if (quote) { if (c2 === quote && inner.charAt(j - 1) !== "\\") quote = ""; continue; }
      if (c2 === '"' || c2 === "'") { quote = c2; continue; }
      if (c2 === "(" || c2 === "[") parenDepth += 1;
      if (c2 === ")" || c2 === "]") parenDepth -= 1;
      if (c2 === "," && parenDepth === 0) { comma = j; break; }
    }
    var name = (comma === -1 ? inner : inner.slice(0, comma)).trim();
    var fallback = comma === -1 ? undefined : inner.slice(comma + 1);
    var candidates = [];
    function addCandidates(list) {
      list.forEach(function (v) {
        if (candidates.indexOf(v) === -1) candidates.push(v);
      });
    }
    function fallbackCandidates(seenForFallback) {
      return fallback === undefined ? [null]
        : judgeResolveVars(fallback, customs, depth + 1, seenForFallback);
    }
    if (!/^--[\w-]+$/.test(name)) {
      candidates = [null];
    } else if (seen[name]) {
      addCandidates(fallbackCandidates(seen));
    } else if (Object.prototype.hasOwnProperty.call(customs, name)) {
      var nextSeen = {};
      Object.keys(seen).forEach(function (k) { nextSeen[k] = true; });
      nextSeen[name] = true;
      customs[name].forEach(function (customValue) {
        if (customValue === JUDGE_UNKNOWN_VALUE) {
          addCandidates([JUDGE_UNKNOWN_VALUE]);
        } else if (customValue === null) {
          addCandidates(fallbackCandidates(nextSeen));
        } else {
          judgeResolveVars(customValue, customs, depth + 1, nextSeen)
            .forEach(function (resolved) {
              if (resolved === null) addCandidates(fallbackCandidates(nextSeen));
              else addCandidates([resolved]);
            });
        }
      });
    } else {
      addCandidates(fallbackCandidates(seen));
    }
    var suffixes = judgeResolveVars(value.slice(end + 1), customs, depth, seen);
    var out = [];
    candidates.forEach(function (candidate) {
      suffixes.forEach(function (suffix) {
        var combined;
        if (candidate === null || suffix === null) combined = null;
        else if (candidate === JUDGE_UNKNOWN_VALUE
          || suffix === JUDGE_UNKNOWN_VALUE) combined = JUDGE_UNKNOWN_VALUE;
        else combined = value.slice(0, start) + candidate + suffix;
        if (out.indexOf(combined) === -1 && out.length < 24) out.push(combined);
      });
    });
    return out.length ? out : [null];
  }
  function judgeEvalArith(expr) {
    var tokens = [], i = 0;
    while (i < expr.length) {
      var ch = expr.charAt(i);
      if (/\s/.test(ch)) { i += 1; continue; }
      if ("+-*/(),".indexOf(ch) !== -1) { tokens.push(ch); i += 1; continue; }
      var m = /^(?:\d+(?:\.\d+)?|\.\d+)([a-z%]*)/.exec(expr.slice(i));
      if (!m) return null;
      tokens.push({ n: parseFloat(m[0]), unit: m[1] || "" });
      i += m[0].length;
    }
    var pos = 0;
    function parseExpr() {
      var left = parseTerm();
      while (left && (tokens[pos] === "+" || tokens[pos] === "-")) {
        var op = tokens[pos]; pos += 1;
        var right = parseTerm();
        if (!right) return null;
        left = { n: op === "+" ? left.n + right.n : left.n - right.n,
          unit: left.unit || right.unit };
      }
      return left;
    }
    function parseTerm() {
      var left = parseFactor();
      while (left && (tokens[pos] === "*" || tokens[pos] === "/")) {
        var op = tokens[pos]; pos += 1;
        var right = parseFactor();
        if (!right || (op === "/" && right.n === 0)) return null;
        left = { n: op === "*" ? left.n * right.n : left.n / right.n,
          unit: op === "/" && left.unit && left.unit === right.unit
            ? "" : left.unit || right.unit };
      }
      return left;
    }
    function parseFactor() {
      var token = tokens[pos];
      if (token === "+" || token === "-") {
        pos += 1;
        var inner = parseFactor();
        return inner ? { n: token === "-" ? -inner.n : inner.n, unit: inner.unit } : null;
      }
      if (token === "(") {
        pos += 1;
        var grouped = parseExpr();
        if (!grouped || tokens[pos] !== ")") return null;
        pos += 1;
        return grouped;
      }
      if (token && typeof token === "object") { pos += 1; return token; }
      return null;
    }
    var result = parseExpr();
    return result && pos === tokens.length ? result : null;
  }
  function judgeEvalMath(value) {
    var out = value;
    for (var round = 0; round < 10; round++) {
      var m = /\b(calc|min|max|clamp)\(/i.exec(out);
      if (!m) break;
      var open = m.index + m[0].length - 1, depth = 0, end = -1;
      for (var i = open; i < out.length; i++) {
        if (out.charAt(i) === "(") depth += 1;
        if (out.charAt(i) === ")") { depth -= 1; if (depth === 0) { end = i; break; } }
      }
      if (end === -1) break;
      var inner = out.slice(open + 1, end);
      var evaluated = null;
      if (m[1].toLowerCase() === "calc") {
        evaluated = judgeEvalArith(inner);
      } else {
        var parts = judgeSplitTop(inner, ",").map(function (part) {
          return judgeEvalArith(part.trim());
        });
        if (parts.every(function (p) { return p; })) {
          var nums = parts.map(function (p) { return p.n; });
          var n = m[1].toLowerCase() === "min" ? Math.min.apply(null, nums)
            : m[1].toLowerCase() === "max" ? Math.max.apply(null, nums)
            : nums.length === 3 ? Math.max(nums[0], Math.min(nums[1], nums[2])) : null;
          if (n !== null) {
            var unit = "";
            parts.forEach(function (p) { if (!unit && p.unit) unit = p.unit; });
            evaluated = { n: n, unit: unit };
          }
        }
      }
      if (!evaluated) break;
      out = out.slice(0, m.index)
        + (Math.round(evaluated.n * 1000000) / 1000000) + evaluated.unit
        + out.slice(end + 1);
    }
    return out;
  }
  function judgeResolvedValues(decls, prop, customs) {
    if (!decls[prop]) return [null];
    return judgeResolveVars(decls[prop].value, customs, 0, {}).map(function (v) {
      return v === null || v === JUDGE_UNKNOWN_VALUE
        ? v : judgeEvalMath(v).trim().toLowerCase();
    });
  }
  function judgeDeclsBadVar(decls) {
    var hidingProps = ["display", "visibility", "content-visibility", "opacity",
      "font-size", "font", "color", "width", "height", "max-height", "transform",
      "scale", "clip-path", "position", "left", "top", "text-indent", "overflow"];
    var customs = judgeMergeCustoms({}, decls);
    return hidingProps.some(function (prop) {
      if (!decls[prop] || !/var\(/i.test(decls[prop].value)) return false;
      return judgeResolvedValues(decls, prop, customs).some(function (v) {
        return v === null || v === JUDGE_UNKNOWN_VALUE;
      });
    });
  }
  function judgePropertyDefaults(src) {
    var result = { defaults: {}, nonInherit: {} };
    var m;
    var propertyRe = /@property\s+(--[\w-]+)\s*\{([^}]*)\}/g;
    while ((m = propertyRe.exec(src)) !== null) {
      var decls = judgeParseDecls(m[2]);
      result.defaults[m[1]] = [decls["initial-value"]
        ? decls["initial-value"].value.trim() : null];
      if (decls.inherits && decls.inherits.value.trim() === "false") {
        result.nonInherit[m[1]] = true;
      }
    }
    var registerRe = /registerProperty\s*\(\s*\{([\s\S]{0,500}?)\}\s*\)/g;
    while ((m = registerRe.exec(src)) !== null) {
      var nameM = /name\s*:\s*["'](--[\w-]+)["']/.exec(m[1]);
      if (!nameM) continue;
      var initialM = /initialValue\s*:\s*(?:["']([^"']*)["']|(-?[\d.]+[a-z%]*))/.exec(m[1]);
      result.defaults[nameM[1]] = [initialM
        ? judgeNormalizeCssValue(initialM[1] !== undefined ? initialM[1] : initialM[2]).trim()
        : null];
      if (/inherits\s*:\s*false/.test(m[1])) result.nonInherit[nameM[1]] = true;
    }
    return result;
  }
  function judgeGlobalCustoms(src, rules, defaultsInfo) {
    var map = judgeCloneCustoms(defaultsInfo.defaults);
    rules.forEach(function (rule) {
      var selector = rule.selector.trim().toLowerCase();
      if (["html", "body", ":root", "*"].indexOf(selector) === -1) return;
      if (rule.cond === 2) return;
      map = judgeMergeCustoms(map, rule.decls, rule.cond === 1);
    });
    return map;
  }
  function judgeJsCustomProps(src) {
    var result = { global: {}, generic: {}, ids: {}, classes: {} };
    var docIds = {}, varIds = {}, varClasses = {}, m;
    var idRe = /\bid\s*=\s*["']([^"']+)["']/g;
    while ((m = idRe.exec(src)) !== null) docIds[m[1]] = true;
    var varRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))/g;
    while ((m = varRe.exec(src)) !== null) {
      if (m[2] || m[3]) varIds[m[1]] = m[2] || m[3];
      else varClasses[m[1]] = m[4] || m[5];
    }
    function targetOf(receiver) {
      var tail = receiver.slice(-250);
      if (/\bdocument\s*\.\s*(?:documentElement|body|head)\s*$/.test(tail)) {
        return { kind: "global" };
      }
      var gm = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
      if (gm) return { kind: "ids", key: gm[1] || gm[2] };
      gm = /(?:querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
      if (gm) return { kind: "classes", key: gm[1] || gm[2] };
      var vm = /([A-Za-z_$][\w$]*)\s*(?:\[[^\]]*\])?\s*$/.exec(tail.trim());
      if (vm) {
        if (varIds[vm[1]]) return { kind: "ids", key: varIds[vm[1]] };
        if (varClasses[vm[1]]) return { kind: "classes", key: varClasses[vm[1]] };
        if (docIds[vm[1]]) return { kind: "ids", key: vm[1] };
      }
      return { kind: "generic" };
    }
    function add(target, name, value) {
      if (!/^--[\w-]+$/.test(name)) return;
      var map;
      if (target.kind === "global") map = result.global;
      else if (target.kind === "generic") map = result.generic;
      else {
        if (!result[target.kind][target.key]) result[target.kind][target.key] = {};
        map = result[target.kind][target.key];
      }
      judgeAddCustom(map, name, value);
    }
    function splitArgs(openIndex) {
      var args = [], depth = 0, quote = "", start = openIndex + 1;
      for (var i = openIndex; i < src.length; i++) {
        var ch = src.charAt(i);
        if (quote) {
          if (ch === quote && src.charAt(i - 1) !== "\\") quote = "";
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
        if (ch === "(" || ch === "[" || ch === "{") depth += 1;
        if (ch === ")" || ch === "]" || ch === "}") {
          depth -= 1;
          if (depth === 0) { args.push(src.slice(start, i)); return args; }
        }
        if (ch === "," && depth === 1) {
          args.push(src.slice(start, i));
          start = i + 1;
        }
      }
      return args;
    }
    function literalValue(expr) {
      if (expr === undefined) return JUDGE_UNKNOWN_VALUE;
      var text = expr.trim();
      var parts = judgeSplitTop(text, "+");
      var out = "";
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i].trim();
        var sm = /^(['"`])((?:\\.|(?!\1)[\s\S])*)\1$/.exec(part);
        if (sm && sm[2].indexOf("${") === -1) { out += sm[2]; continue; }
        if (/^-?[\d.]+[a-z%]*$/i.test(part)) { out += part; continue; }
        return JUDGE_UNKNOWN_VALUE;
      }
      return judgeNormalizeCssValue(out).trim();
    }
    function literalName(expr) {
      var value = literalValue(expr);
      return value === JUDGE_UNKNOWN_VALUE ? null : value;
    }
    var stylePropRe = /\.style\s*\.\s*(setProperty|removeProperty)\s*\(/g;
    while ((m = stylePropRe.exec(src)) !== null) {
      var args = splitArgs(stylePropRe.lastIndex - 1);
      var name = literalName(args[0]);
      if (!name || name.indexOf("--") !== 0) continue;
      var target = targetOf(src.slice(0, m.index));
      if (m[1] === "removeProperty") add(target, name, null);
      else {
        var value = literalValue(args[1]);
        add(target, name, value === "" ? null : value);
      }
    }
    var cssTextRe = /\.style\s*\.\s*cssText\s*\+?=\s*/g;
    while ((m = cssTextRe.exec(src)) !== null) {
      var cssValue = literalValue(src.slice(cssTextRe.lastIndex,
        cssTextRe.lastIndex + 500).split(/;\s*(?:\n|$)/)[0].replace(/;\s*$/, ""));
      if (cssValue === JUDGE_UNKNOWN_VALUE) continue;
      var cssDecls = judgeParseDecls(cssValue);
      var cssTarget = targetOf(src.slice(0, m.index));
      Object.keys(cssDecls).forEach(function (prop) {
        if (prop.indexOf("--") === 0) add(cssTarget, prop, cssDecls[prop].value.trim());
      });
    }
    var setAttrRe = /\.setAttribute\s*\(/g;
    while ((m = setAttrRe.exec(src)) !== null) {
      var attrArgs = splitArgs(setAttrRe.lastIndex - 1);
      if (literalName(attrArgs[0]) !== "style") continue;
      var styleValue = literalValue(attrArgs[1]);
      if (styleValue === JUDGE_UNKNOWN_VALUE) continue;
      var styleDecls = judgeParseDecls(styleValue);
      var attrTarget = targetOf(src.slice(0, m.index));
      Object.keys(styleDecls).forEach(function (prop) {
        if (prop.indexOf("--") === 0) {
          add(attrTarget, prop, styleDecls[prop].value.trim());
        }
      });
    }
    var assignRe = /(?:Object\.assign|Reflect\.set)\s*\(([\s\S]{0,200}?)\.style\s*,\s*/g;
    while ((m = assignRe.exec(src)) !== null) {
      var assignTarget = targetOf(m[1]);
      var rest = src.slice(assignRe.lastIndex);
      if (m[0].indexOf("Reflect") === 0) {
        var reflectArgs = splitArgs(src.indexOf("(", m.index));
        var reflectName = literalName(reflectArgs[1]);
        if (reflectName && reflectName.indexOf("--") === 0) {
          add(assignTarget, reflectName, literalValue(reflectArgs[2]));
        }
      } else {
        var entryRe = /["'](--[\w-]+)["']\s*:\s*([^,}]+)/g, em;
        var objText = rest.slice(0, 500);
        while ((em = entryRe.exec(objText)) !== null) {
          add(assignTarget, em[1], literalValue(em[2]));
        }
      }
    }
    var scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi;
    while ((m = scriptRe.exec(src)) !== null) {
      var stringRe = /(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g, sm2;
      while ((sm2 = stringRe.exec(m[1])) !== null) {
        var text = sm2[2];
        if (!/[{;]/.test(text) || text.indexOf("${") !== -1) continue;
        var declRe = /(--[\w-]+)\s*:\s*([^;{}"']+)/g, dm;
        while ((dm = declRe.exec(text)) !== null) {
          add({ kind: "generic" }, dm[1],
            judgeNormalizeCssValue(dm[2]).trim());
        }
      }
    }
    return result;
  }
  function judgeDeclsUnknown(decls, customs) {
    if (!customs) customs = judgeMergeCustoms({}, decls);
    var enums = {
      "display": ["none", "block", "inline", "inline-block", "flex", "inline-flex",
        "grid", "inline-grid", "contents", "flow-root", "table", "table-row",
        "table-cell", "list-item", "run-in", "inline-table", "table-caption",
        "table-column", "table-column-group", "table-header-group",
        "table-footer-group", "table-row-group", "ruby", "ruby-base",
        "ruby-text", "ruby-base-container", "ruby-text-container", "masonry",
        "box", "inline-box", "flexbox", "inline-flexbox"],
      "visibility": ["visible", "hidden", "collapse"],
      "content-visibility": ["visible", "hidden", "auto"]
    };
    return Object.keys(decls).some(function (prop) {
      if (!judgeKnownCssProp(prop)) return true;
      var list = enums[prop];
      if (!list) return false;
      return judgeResolvedValues(decls, prop, customs).some(function (raw) {
        if (raw === null) return false;
        if (raw === JUDGE_UNKNOWN_VALUE || /\battr\(/.test(raw)) return true;
        var value = raw.replace(/^-(webkit|moz|ms|o)-/, "");
        if (["inherit", "initial", "unset", "revert", "revert-layer"]
          .indexOf(value) !== -1) return false;
        if (list.indexOf(value) !== -1) return false;
        if (prop === "display" && value.split(/\s+/).every(function (w) {
          return ["block", "inline", "flow", "flow-root", "flex", "grid",
            "list-item", "table", "ruby"].indexOf(w) !== -1;
        })) return false;
        return /^[a-z][\w-]*(\s+[a-z][\w-]*)*$/.test(value);
      });
    });
  }
  function judgeJsUnknownStyle(src) {
    var result = { ids: {}, generic: false };
    var docIds = {};
    var idM, idRe = /\bid\s*=\s*["']([^"']+)["']/g;
    while ((idM = idRe.exec(src)) !== null) docIds[idM[1]] = true;
    function mark(id) {
      if (id && docIds[id]) result.ids[id] = true;
      else if (id && id.charAt(0) === "#") result.ids[id.slice(1)] = true;
      else result.generic = true;
    }
    function targetBefore(index) {
      var before = src.slice(Math.max(0, index - 200), index);
      var m = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*$/
        .exec(before);
      if (!m) return null;
      if (m[1]) return "#" + m[1];
      if (m[2]) return "#" + m[2];
      return m[3];
    }
    function literalAfter(index) {
      var rest = src.slice(index).replace(/^\s+/, "");
      var q = rest.charAt(0);
      if (q !== '"' && q !== "'" && q !== "`") return null;
      var end = rest.indexOf(q, 1);
      if (end === -1) return null;
      var v = rest.slice(1, end);
      return v.indexOf("${") === -1 ? v : null;
    }
    function declsBad(decls) {
      return judgeDeclsUnknown(decls) || judgeDeclHidden(decls)
        || judgeDeclsBadVar(decls);
    }
    var hidingProps = ["display", "visibility", "content-visibility", "opacity",
      "font-size", "font", "color", "width", "height", "max-height", "transform",
      "scale", "clip-path", "position", "left", "top", "text-indent", "overflow"];
    function checkProp(id, prop, value) {
      var decls = {};
      decls[prop] = { value: judgeNormalizeCssValue(value || ""), important: false };
      if (!judgeKnownCssProp(prop)
        || (value !== null && declsBad(decls))
        || (value !== null && hidingProps.indexOf(prop) !== -1
          && /var\(/i.test(value))
        || (value === null && hidingProps.indexOf(prop) !== -1)) mark(id);
    }
    var m;
    var styleRe = /\.style\s*(?:\.\s*([A-Za-z_$][\w$]*)\s*(\+?=)(?!=)|\[\s*(?:['"]([^'"]*)['"]|([^\]]+))\]\s*(\+?=)(?!=)|\.\s*setProperty\s*\()/g;
    while ((m = styleRe.exec(src)) !== null) {
      var id = targetBefore(m.index);
      if (m[1]) {
        if (m[1] === "cssText") {
          var v = literalAfter(styleRe.lastIndex);
          if (v === null || declsBad(judgeParseDecls(v))) mark(id);
        } else {
          var prop = (m[1] === "cssFloat" || m[1] === "styleFloat") ? "float"
            : m[1].replace(/[A-Z]/g, function (c) {
              return "-" + c.toLowerCase();
            });
          if (prop.indexOf("ms-") === 0) prop = "-" + prop;
          checkProp(id, prop, literalAfter(styleRe.lastIndex));
        }
      } else if (m[3] !== undefined || m[4] !== undefined) {
        if (m[3] === undefined) mark(id);
        else checkProp(id, m[3].toLowerCase(), literalAfter(styleRe.lastIndex));
      } else {
        var arg = literalAfter(styleRe.lastIndex);
        if (arg === null) {
          mark(id);
        } else {
          var rest = src.slice(styleRe.lastIndex)
            .replace(/^\s*(['"`])[^'"`]*\1\s*,\s*/, "");
          var q = rest.charAt(0), value = null;
          if (q === '"' || q === "'" || q === "`") {
            var end = rest.indexOf(q, 1);
            if (end !== -1 && rest.slice(1, end).indexOf("${") === -1) {
              value = rest.slice(1, end);
            }
          }
          checkProp(id, arg.toLowerCase(), value);
        }
      }
    }
    var attrRe = /\.setAttribute\s*\(\s*(['"])style\1\s*,/g;
    while ((m = attrRe.exec(src)) !== null) {
      var v2 = literalAfter(attrRe.lastIndex);
      if (v2 === null || declsBad(judgeParseDecls(v2))) {
        mark(targetBefore(m.index));
      }
    }
    var assignRe = /(?:Object\.assign|Reflect\.set)\s*\(([\s\S]{0,200}?)\.style\s*,\s*/g;
    while ((m = assignRe.exec(src)) !== null) {
      var id2 = targetBefore(m.index + m[0].indexOf(".style"));
      var rest2 = src.slice(assignRe.lastIndex).replace(/^\s+/, "");
      if (m[0].indexOf("Reflect") === 0) {
        var p = literalAfter(assignRe.lastIndex);
        if (p === null) mark(id2);
        else checkProp(id2, p.toLowerCase(), null);
      } else if (rest2.charAt(0) !== "{") {
        mark(id2);
      } else {
        var obj = rest2.slice(0, rest2.indexOf("}") + 1);
        var keyRe = /([A-Za-z_$][\w$]*|'[^']*'|"[^"]*")\s*:\s*('[^']*'|"[^"]*"|[^,}]+)/g, km, any = false;
        while ((km = keyRe.exec(obj)) !== null) {
          any = true;
          var key = km[1].replace(/^['"]|['"]$/g, "");
          var kp = /^[a-z-]+$/.test(key) ? key
            : key.replace(/[A-Z]/g, function (c) {
              return "-" + c.toLowerCase();
            });
          if (!judgeKnownCssProp(kp)) mark(id2);
          else if (hidingProps.indexOf(kp) !== -1) {
            var assignValue = km[2].trim();
            var assignLiteral = /^(['"])((?:\\.|(?!\1)[\s\S])*)\1$/.exec(assignValue);
            if (!assignLiteral) mark(id2);
            else checkProp(id2, kp, assignLiteral[2]);
          }
        }
        if (!any) mark(id2);
      }
    }
    return result;
  }
  function judgeKnownHtmlAttr(name) {
    name = (name || "").toLowerCase();
    if (!name) return false;
    if (/^data-[a-z0-9][\w-]*$/.test(name)) return true;
    if (/^aria-[a-z][a-z-]*$/.test(name)) return true;
    if (!judgeKnownHtmlAttr.set) {
      judgeKnownHtmlAttr.set = {};
      ("accesskey autocapitalize autofocus autocorrect class contenteditable "
      + "contextmenu dir draggable dropzone enterkeyhint exportparts hidden id "
      + "inert inputmode is itemid itemprop itemref itemscope itemtype lang "
      + "nonce part popover role slot spellcheck style tabindex title translate "
      + "virtualkeyboardpolicy writingsuggestions accept action align allow "
      + "allowfullscreen alt archive async autocomplete autoplay axis background "
      + "bgcolor blocking border cellpadding cellspacing challenge char charoff "
      + "charset checked cite classid clear codebase codetype color cols colspan "
      + "compact controls coords crossorigin data datetime decoding default defer "
      + "dirname disabled download elementtiming enctype event face fetchpriority "
      + "for form formaction formenctype formmethod formnovalidate formtarget "
      + "frame frameborder headers height high href hreflang hspace http-equiv "
      + "icon imagesizes imagesrcset integrity ismap kind label language list "
      + "loading longdesc loop low manifest marginheight marginwidth max "
      + "maxlength media method min minlength multiple muted name nohref "
      + "noresize noshade novalidate nowrap object open optimum pattern ping "
      + "placeholder playsinline poster preload profile prompt radiogroup "
      + "readonly referrerpolicy rel required reversed rows rowspan rules "
      + "sandbox scheme scope scrolling selected shadowrootclonable "
      + "shadowrootdelegatesfocus shadowrootmode shadowrootserializable shape "
      + "size sizes span src srcdoc srclang srcset standby start step summary "
      + "target type typemustmatch usemap valign value valuetype version vspace "
      + "width wrap xmlns xml:lang xml:space xml:base xlink:href xlink:title "
      + "xlink:type xlink:role xlink:arcrole xlink:show xlink:actuate "
      + "attributionsrc browsingtopics closedby command commandfor credentialless "
      + "interestfor popovertarget popovertargetaction capture controlslist "
      + "disablepictureinpicture disableremoteplayback abbr "
      + "about content datatype inlist prefix property resource rev typeof vocab "
      + "accent-height accumulate additive alignment-baseline alphabetic "
      + "amplitude arabic-form ascent attributeName attributename attributeType "
      + "attributetype azimuth baseFrequency basefrequency baseProfile "
      + "baseprofile baseline-shift bbox begin bias by calcMode calcmode "
      + "cap-height clip clip-path clip-rule clipPathUnits clippathunits color "
      + "color-interpolation color-interpolation-filters color-profile "
      + "color-rendering contentScriptType contentscripttype contentStyleType "
      + "contentstyletype cx cy d descent diffuseConstant diffuseconstant "
      + "direction display divisor dominant-baseline dur dx dy edgeMode edgemode "
      + "elevation enable-background end exponent externalResourcesRequired "
      + "externalresourcesrequired fill fill-opacity fill-rule filter "
      + "filterRes filterres filterUnits filterunits flood-color flood-opacity "
      + "font-family font-size font-size-adjust font-stretch font-style "
      + "font-variant font-weight format from fx fy fr g1 g2 glyph-name "
      + "glyph-orientation-horizontal glyph-orientation-vertical glyphRef "
      + "glyphref gradientTransform gradienttransform gradientUnits "
      + "gradientunits hanging horiz-adv-x horiz-origin-x horiz-origin-y "
      + "ideographic image-rendering in in2 intercept k k1 k2 k3 k4 "
      + "kernelMatrix kernelmatrix kernelUnitLength kernelunitlength kerning "
      + "keyPoints keypoints keySplines keysplines keyTimes keytimes lengthAdjust "
      + "lengthadjust letter-spacing lighting-color limitingConeAngle "
      + "limitingconeangle marker-end marker-height marker-mid marker-start "
      + "marker-units marker-width markerHeight markerUnits markerWidth mask "
      + "maskContentUnits maskUnits maskcontentunits maskunits mathematical "
      + "max mode numOctaves numoctaves offset opacity operator order orient "
      + "orientation origin overflow overline-position overline-thickness "
      + "paint-order panose-1 pathLength pathlength patternContentUnits "
      + "patternTransform patternUnits patterncontentunits patterntransform "
      + "patternunits pointer-events points pointsAtX pointsAtY pointsAtZ "
      + "pointsatx pointsaty pointsatz preserveAlpha preserveAspectRatio "
      + "preservealpha preserveaspectratio primitiveUnits primitiveunits r "
      + "radius refX refY refx refy rendering-intent repeatCount repeatDur "
      + "repeatcount repeatdur requiredExtensions requiredFeatures "
      + "requiredextensions requiredfeatures restart result rotate rx ry scale "
      + "seed shape-rendering slope spacing specularConstant specularExponent "
      + "specularconstant specularexponent speed spreadMethod spreadmethod "
      + "startOffset startoffset stdDeviation stddeviation stemh stemv "
      + "stitchTiles stitchtiles stop-color stop-opacity strikethrough-position "
      + "strikethrough-thickness string stroke stroke-dasharray "
      + "stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit "
      + "stroke-opacity stroke-width surfaceScale surfacescale systemLanguage "
      + "systemlanguage tableValues tablevalues targetX targetY targetx targety "
      + "text-anchor text-decoration text-rendering textLength textlength to "
      + "transform type u1 u2 underline-position underline-thickness unicode "
      + "unicode-bidi unicode-range units-per-em v-alphabetic v-hanging "
      + "v-ideographic v-mathematical values vector-effect version vert-adv-x "
      + "vert-adv-y vert-origin-x vert-origin-y viewBox viewTarget viewbox "
      + "viewtarget visibility widths word-spacing writing-mode x x-height "
      + "x1 x2 xChannelSelector xchannelselector y y1 y2 yChannelSelector "
      + "ychannelselector z zoomAndPan zoomandpan "
      + "accent accentunder actiontype align alignmentscope altimg altimg-height "
      + "altimg-valign altimg-width alttext bevelled bevelledlevel bevelledsize "
      + "charalign close columnalign columnlines columnspacing columnspan "
      + "crossout decimalpoint denomalign depth displaystyle edge equalcolumns "
      + "equalrows fence form frame groupalign indentalign indentalignfirst "
      + "indentalignlast indentlevel indentshift indentshiftfirst "
      + "indentshiftlast infixbreakstyle largeop length linethickness "
      + "location longdivstyle lquote lspace mathbackground mathcolor "
      + "mathsize mathvariant maxsize minlabelspacing minsize movablelimits "
      + "notation numalign numpoints other otherfence position rowalign "
      + "rowlines rowspacing rowspan rspace scriptlevel scriptminsize "
      + "scriptsizemultiplier selection separator separators shift side "
      + "stackalign stretchy subscriptshift superscriptshift symmetric "
      + "voffset width")
        .split(/\s+/).forEach(function (a) {
          judgeKnownHtmlAttr.set[a.toLowerCase()] = true;
        });
      judgeKnownHtmlAttr.events = {};
      ("abort animationcancel animationend animationiteration auxclick "
      + "beforeinput beforematch beforetoggle beforeunload blur cancel canplay "
      + "canplaythrough change click close contextmenu copy cuechange cut "
      + "dblclick drag dragend dragenter dragleave dragover dragstart drop "
      + "durationchange emptied ended error focus focusin focusout formdata "
      + "fullscreenchange gotpointercapture hashchange input invalid keydown "
      + "keypress keyup load loadeddata loadedmetadata loadstart "
      + "lostpointercapture message mousedown mouseenter mouseleave mousemove "
      + "mouseout mouseover mouseup offline online pagehide pageshow paste "
      + "pause play playing pointercancel pointerdown pointerenter pointerleave "
      + "pointermove pointerout pointerover pointerup popstate progress "
      + "ratechange reset resize scroll scrollend securitypolicyviolation "
      + "seeked seeking select slotchange stalled storage submit suspend "
      + "timeupdate toggle touchcancel touchend touchmove touchstart "
      + "transitioncancel transitionend transitionrun transitionstart unload "
      + "visibilitychange volumechange waiting wheel")
        .split(/\s+/).forEach(function (e) {
          judgeKnownHtmlAttr.events[e] = true;
        });
    }
    if (name.indexOf("on") === 0) {
      return !!judgeKnownHtmlAttr.events[name.slice(2)];
    }
    return !!judgeKnownHtmlAttr.set[name];
  }
  function judgeAttrEnumBad(tag, name, value) {
    name = (name || "").toLowerCase();
    var v = (value === undefined || value === null ? "" : String(value)).trim();
    var lv = v.toLowerCase();
    if (!v) return false;
    if (name === "visibility") return lv === "hidden" || lv === "collapse"
      || !(lv === "visible");
    if (name === "display") {
      var dtoks = lv.split(/\s+/);
      if (dtoks.indexOf("none") !== -1) return true;
      var dknown = { block: 1, inline: 1, "inline-block": 1, flex: 1,
        "inline-flex": 1, grid: 1, "inline-grid": 1, flow: 1, "flow-root": 1,
        table: 1, "inline-table": 1, "table-row": 1, "table-cell": 1,
        "table-column": 1, "table-column-group": 1, "table-row-group": 1,
        "table-header-group": 1, "table-footer-group": 1, "table-caption": 1,
        "list-item": 1, contents: 1, "run-in": 1, ruby: 1, "ruby-base": 1,
        "ruby-text": 1, "ruby-base-container": 1, "ruby-text-container": 1 };
      return dtoks.some(function (t) { return !dknown[t]; });
    }
    if (name === "color" || name === "fill" || name === "flood-color"
      || name === "lighting-color" || name === "stop-color"
      || name === "mathcolor" || name === "mathbackground") {
      return lv === "transparent" || (name === "fill" && lv === "none");
    }
    if (name === "opacity" || name === "fill-opacity") {
      var on = parseFloat(lv);
      return !isNaN(on) && on <= 0;
    }
    if (name === "font-size") {
      if (/^(xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger)$/.test(lv)) return false;
      if (/^[\d.]+(px|em|rem|%|pt|pc|in|cm|mm|q|vw|vh|vmin|vmax|ch|ex|cap|ic|lh|rlh)$/.test(lv)) {
        return parseFloat(lv) <= 0;
      }
      if (/^0+$/.test(lv)) return true;
      return /^[a-z][a-z-]*$/.test(lv);
    }
    if (name === "type") {
      var tsets = {
        input: "hidden text search tel url email password date month week time datetime-local number range color checkbox radio file submit image reset button",
        button: "submit reset button menu",
        script: "module importmap speculationrules text/javascript application/javascript text/ecmascript application/ecmascript",
        style: "text/css",
        ol: "1 a i",
        ul: "disc circle square",
        menu: "context toolbar list disc circle square",
        li: "disc circle square 1 a i",
        fecolormatrix: "matrix saturate huerotate luminancetoalpha",
        fefunca: "identity table discrete linear gamma",
        fefuncb: "identity table discrete linear gamma",
        fefuncg: "identity table discrete linear gamma",
        fefuncr: "identity table discrete linear gamma",
        feturbulence: "fractalnoise turbulence"
      };
      var tset = tag ? tsets[tag] : null;
      if (tset) return tset.split(" ").indexOf(lv) === -1;
      if (tag === "link" || tag === "a" || tag === "area" || tag === "source"
        || tag === "embed" || tag === "object" || tag === "track") {
        return !/^[\w.+-]+\/[\w.+-]+$/.test(lv);
      }
      if (!tag) {
        var union = {};
        Object.keys(tsets).forEach(function (k) {
          tsets[k].split(" ").forEach(function (t) { union[t] = true; });
        });
        ("text/css application/json application/ld+json text/plain "
        + "image/png image/jpeg image/gif image/svg+xml image/webp image/avif "
        + "image/x-icon video/mp4 video/webm audio/mpeg audio/ogg audio/wav")
          .split(" ").forEach(function (t) { union[t] = true; });
        return !union[lv] && !/^[\w.+-]+\/[\w.+-]+$/.test(lv);
      }
      return false;
    }
    if (name === "target" || name === "formtarget") {
      if (lv.charAt(0) !== "_") return false;
      return ["_blank", "_self", "_parent", "_top"].indexOf(lv) === -1;
    }
    if (name === "tabindex") return !/^-?\d+$/.test(lv);
    if (name === "form") {
      return tag === "mo" && ["prefix", "infix", "postfix"].indexOf(lv) === -1;
    }
    if (name === "method") {
      var mset = tag === "textpath" ? ["align", "stretch"]
        : tag ? ["get", "post", "dialog"]
        : ["get", "post", "dialog", "align", "stretch"];
      return mset.indexOf(lv) === -1;
    }
    if (name === "command") {
      if (lv.indexOf("--") === 0) return false;
      return ["show-modal", "close", "request-close", "show-popover",
        "hide-popover", "toggle-popover"].indexOf(lv) === -1;
    }
    if (name === "cursor" && lv.indexOf("url(") === 0) return false;
    if (name === "preserveaspectratio") {
      var ptoks = lv.split(/\s+/);
      if (ptoks[0] === "defer") ptoks = ptoks.slice(1);
      var palign = ["none", "xminymin", "xmidymin", "xmaxymin", "xminymid",
        "xmidymid", "xmaxymid", "xminymax", "xmidymax", "xmaxymax"];
      if (palign.indexOf(ptoks[0]) === -1) return true;
      return ptoks.length > 1 && ["meet", "slice"].indexOf(ptoks[1]) === -1;
    }
    if (name === "orient") {
      if (lv === "auto" || lv === "auto-start-reverse") return false;
      return !/^-?[\d.]+(deg|rad|grad|turn)?$/.test(lv);
    }
    if (name === "refx" || name === "refy") {
      if (["left", "center", "right", "top", "bottom"].indexOf(lv) !== -1) return false;
      return !/^-?[\d.]+(%|px|em|rem)?$/.test(lv);
    }
    if (name === "font-weight") {
      if (/^(normal|bold|bolder|lighter)$/.test(lv)) return false;
      return !/^\d+$/.test(lv);
    }
    if (name === "font-stretch") {
      if (/^(ultra-condensed|extra-condensed|condensed|semi-condensed|normal|semi-expanded|expanded|extra-expanded|ultra-expanded)$/.test(lv)) return false;
      return !/^[\d.]+%$/.test(lv);
    }
    if (name === "letter-spacing" || name === "word-spacing" || name === "kerning"
      || name === "baseline-shift" || name === "mathsize" || name === "linethickness") {
      var kw = { "letter-spacing": ["normal"], "word-spacing": ["normal"],
        kerning: ["auto"], "baseline-shift": ["baseline", "sub", "super"],
        mathsize: ["small", "normal", "big"],
        linethickness: ["medium", "thick", "thin"] }[name];
      if (kw.indexOf(lv) !== -1) return false;
      if (/^(calc|var|min|max|clamp)\(/.test(lv)) return false;
      return !/^-?[\d.]+(px|em|rem|%|pt|pc|in|cm|mm|q|ex|ch)?$/.test(lv);
    }
    if (name === "font-size-adjust") {
      return lv !== "none" && !/^[\d.]+$/.test(lv);
    }
    if (name === "enable-background") {
      var etok = lv.split(/\s+/)[0];
      return etok !== "new" && etok !== "accumulate";
    }
    if (name.indexOf("aria-") === 0) {
      var ariaSets = {
        "aria-hidden": "true false undefined",
        "aria-expanded": "true false undefined",
        "aria-checked": "true false mixed undefined",
        "aria-pressed": "true false mixed undefined",
        "aria-selected": "true false undefined",
        "aria-grabbed": "true false undefined",
        "aria-modal": "true false",
        "aria-multiline": "true false",
        "aria-multiselectable": "true false",
        "aria-readonly": "true false",
        "aria-required": "true false",
        "aria-busy": "true false",
        "aria-atomic": "true false",
        "aria-disabled": "true false",
        "aria-current": "page step location date time true false",
        "aria-haspopup": "true false menu listbox tree grid dialog",
        "aria-invalid": "grammar spelling true false",
        "aria-live": "polite assertive off",
        "aria-orientation": "horizontal vertical undefined",
        "aria-sort": "ascending descending other none",
        "aria-autocomplete": "inline list both none"
      };
      if (ariaSets[name]) return ariaSets[name].split(" ").indexOf(lv) === -1;
      if (name === "aria-dropeffect") {
        return lv.split(/\s+/).some(function (t) {
          return ["copy", "move", "link", "execute", "popup", "none"].indexOf(t) === -1;
        });
      }
      if (name === "aria-relevant") {
        return lv.split(/\s+/).some(function (t) {
          return ["additions", "removals", "text", "all"].indexOf(t) === -1;
        });
      }
      return false;
    }
    var tokenSets = {
      rel: "alternate apple-touch-icon apple-touch-startup-image author bookmark canonical chrome-webstore-item dns-prefetch external help icon license manifest mask-icon me modulepreload next nofollow noopener noreferrer opener pingback preconnect prefetch preload prerender prev search shortcut stylesheet tag first last up contents index glossary copyright chapter section subsection appendix start made amphtml archives attachment category home in-reply-to profile webmention micropub authorization_endpoint token_endpoint edituri wlwmanifest service payment openid2.provider openid2.local_id openid.delegate openid.server friend contact acquaintance met co-worker colleague co-resident neighbor child parent sibling spouse kin muse crush date sweetheart",
      role: "alert alertdialog application article banner button cell checkbox columnheader combobox complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid gridcell group heading img insertion link list listbox listitem log main marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status strong subscript superscript switch tab table tablist tabpanel term textbox time timer toolbar tooltip tree treegrid treeitem command composite input landmark range roletype section sectionhead select structure widget window doc-abstract doc-acknowledgments doc-afterword doc-appendix doc-backlink doc-biblioentry doc-bibliography doc-biblioref doc-chapter doc-colophon doc-conclusion doc-cover doc-credit doc-credits doc-dedication doc-endnote doc-endnotes doc-epigraph doc-epilogue doc-errata doc-example doc-footnote doc-foreword doc-glossary doc-glossref doc-index doc-introduction doc-noteref doc-notice doc-pagebreak doc-pagelist doc-part doc-preface doc-prologue doc-pullquote doc-qna doc-subtitle doc-tip doc-toc graphics-document graphics-object graphics-symbol",
      sandbox: "allow-downloads allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation allow-top-navigation-by-user-activation allow-top-navigation-to-custom-protocols",
      blocking: "render",
      controlslist: "nodownload nofullscreen noremoteplayback",
      notation: "longdiv actuarial radical box roundedbox circle left right top bottom updiagonalstrike downdiagonalstrike verticalstrike horizontalstrike madruwb",
      columnalign: "left center right",
      rowalign: "top bottom center baseline axis",
      charalign: "left center right",
      groupalign: "left center right decimalpoint",
      stackalign: "center left right decimalpoint",
      denomalign: "center left right",
      numalign: "center left right",
      columnlines: "none solid dashed",
      rowlines: "none solid dashed",
      crossout: "none updiagonalstrike downdiagonalstrike verticalstrike horizontalstrike",
      "paint-order": "normal fill stroke markers"
    };
    if (tokenSets[name]) {
      var tset2 = {};
      tokenSets[name].split(" ").forEach(function (t) { tset2[t] = true; });
      return lv.split(/\s+/).some(function (t) {
        if (name === "rel" && (t.indexOf(":") !== -1 || t.indexOf("/") !== -1
         )) return false;
        return !tset2[t];
      });
    }
    if (name === "autocomplete") {
      var acSet = {};
      ("on off name honorific-prefix given-name additional-name family-name "
      + "honorific-suffix nickname email username new-password current-password "
      + "one-time-code organization-title organization street-address "
      + "address-line1 address-line2 address-line3 address-level1 address-level2 "
      + "address-level3 address-level4 country country-name postal-code cc-name "
      + "cc-given-name cc-additional-name cc-family-name cc-number cc-exp "
      + "cc-exp-month cc-exp-year cc-csc cc-type transaction-currency "
      + "transaction-amount language bday bday-day bday-month bday-year sex url "
      + "photo tel tel-country-code tel-national tel-area-code tel-local "
      + "tel-local-prefix tel-local-suffix tel-extension impp webauthn shipping "
      + "billing home work mobile fax pager").split(" ")
        .forEach(function (t) { acSet[t] = true; });
      return lv.split(/\s+/).some(function (t) {
        return !acSet[t] && t.indexOf("section-") !== 0;
      });
    }
    var singleSets = {
      dir: "ltr rtl auto",
      draggable: "true false",
      contenteditable: "true false plaintext-only",
      spellcheck: "true false",
      translate: "yes no",
      autocapitalize: "off none on sentences words characters",
      autocorrect: "on off",
      enterkeyhint: "enter done go next previous search send",
      inputmode: "none text decimal numeric tel search email url",
      loading: "eager lazy",
      decoding: "sync async auto",
      fetchpriority: "high low auto",
      crossorigin: "anonymous use-credentials",
      preload: "none metadata auto",
      referrerpolicy: "no-referrer no-referrer-when-downgrade origin origin-when-cross-origin same-origin strict-origin strict-origin-when-cross-origin unsafe-url",
      formmethod: "get post dialog",
      enctype: "application/x-www-form-urlencoded multipart/form-data text/plain",
      formenctype: "application/x-www-form-urlencoded multipart/form-data text/plain",
      kind: "subtitles captions descriptions chapters metadata",
      shape: "default rect circle poly",
      scope: "row col rowgroup colgroup",
      wrap: "soft hard",
      popovertargetaction: "toggle show hide",
      closedby: "any closerequest none",
      shadowrootmode: "open closed",
      virtualkeyboardpolicy: "auto manual",
      writingsuggestions: "true false",
      capture: "user environment",
      hidden: "hidden until-found",
      popover: "auto manual hint",
      align: "left right center justify char top middle bottom absmiddle absbottom baseline texttop",
      valign: "top middle bottom baseline",
      clear: "left right all none",
      scrolling: "yes no auto",
      frameborder: "0 1",
      rules: "none groups rows cols all",
      frame: "void above below hsides vsides lhs rhs box border none solid dashed",
      valuetype: "data ref object",
      "http-equiv": "content-type default-style refresh x-ua-compatible content-security-policy accept-ch content-language expires pragma cache-control",
      overflow: "visible hidden clip scroll auto overlay paged-x paged-y",
      cursor: "auto default none context-menu help pointer progress wait cell crosshair text vertical-text alias copy move no-drop not-allowed grab grabbing all-scroll col-resize row-resize n-resize e-resize s-resize w-resize ne-resize nw-resize se-resize sw-resize ew-resize ns-resize nesw-resize nwse-resize zoom-in zoom-out",
      "font-style": "normal italic oblique",
      "font-variant": "normal small-caps",
      direction: "ltr rtl",
      "unicode-bidi": "normal embed isolate bidi-override isolate-override plaintext",
      "writing-mode": "horizontal-tb vertical-rl vertical-lr sideways-rl sideways-lr lr-tb rl-tb tb-rl lr rl tb",
      "dominant-baseline": "auto alphabetic hanging ideographic mathematical central middle text-after-edge text-before-edge",
      "alignment-baseline": "baseline before-edge text-before-edge middle central after-edge text-after-edge ideographic alphabetic hanging mathematical",
      "text-anchor": "start middle end",
      "fill-rule": "nonzero evenodd",
      "clip-rule": "nonzero evenodd",
      "stroke-linecap": "butt round square",
      "stroke-linejoin": "miter miter-clip round bevel arcs",
      "vector-effect": "none non-scaling-stroke non-scaling-size non-rotation fixed-position",
      "mask-type": "luminance alpha",
      spreadmethod: "pad reflect repeat",
      lengthadjust: "spacing spacingandglyphs",
      side: "left right leftover rightover",
      spacing: "auto exact",
      zoomandpan: "disable magnify",
      calcmode: "discrete linear paced spline",
      restart: "always whennotactive never",
      additive: "replace sum",
      accumulate: "none sum",
      attributetype: "css xml auto",
      edgemode: "duplicate wrap none",
      operator: "over in out atop xor arithmetic dilate erode",
      mode: "normal multiply screen darken lighten overlay soft-light hard-light color-dodge color-burn difference exclusion hue saturation color luminosity",
      stitchtiles: "stitch nostitch",
      xchannelselector: "r g b a",
      ychannelselector: "r g b a",
      markerunits: "strokewidth userspaceonuse",
      "color-interpolation": "auto srgb linearrgb",
      "color-interpolation-filters": "auto srgb linearrgb",
      "color-rendering": "auto optimizespeed optimizequality",
      "shape-rendering": "auto optimizespeed crispedges geometricprecision",
      "text-rendering": "auto optimizespeed optimizelegibility geometricprecision",
      "image-rendering": "auto smooth high-quality crisp-edges pixelated optimizespeed optimizequality",
      "pointer-events": "visiblepainted visiblefill visiblestroke visible painted fill stroke all none bounding-box",
      gradientunits: "userspaceonuse objectboundingbox",
      maskunits: "userspaceonuse objectboundingbox",
      maskcontentunits: "userspaceonuse objectboundingbox",
      filterunits: "userspaceonuse objectboundingbox",
      clippathunits: "userspaceonuse objectboundingbox",
      patternunits: "userspaceonuse objectboundingbox",
      patterncontentunits: "userspaceonuse objectboundingbox",
      primitiveunits: "userspaceonuse objectboundingbox",
      mathvariant: "normal bold italic bold-italic double-struck bold-fraktur script bold-script fraktur sans-serif bold-sans-serif sans-serif-italic sans-serif-bold-italic monospace initial tailed looped stretched",
      linebreak: "auto newline nobreak goodbreak badbreak",
      indentalign: "left center right auto id",
      indentalignfirst: "left center right auto id",
      indentalignlast: "left center right auto id",
      linebreakstyle: "before after infix",
      location: "e w ne nw se sw n s",
      longdivstyle: "lefttop stackedrightright stackedleftlinetop righttop left left-right right right-left",
      "xml:space": "default preserve",
      "xlink:show": "new replace embed other none",
      "xlink:actuate": "onload onrequest other none",
      "xlink:type": "simple extended locator arc resource title none",
      baseprofile: "none full basic tiny",
      "arabic-form": "initial medial terminal isolated",
      orientation: "h v"
    };
    if (singleSets[name]) return singleSets[name].split(" ").indexOf(lv) === -1;
    return false;
  }
  function judgeAttrEnumName(name) {
    name = (name || "").toLowerCase();
    if (name.indexOf("aria-") === 0) return true;
    return ["visibility", "display", "color", "fill", "flood-color",
      "lighting-color", "stop-color", "mathcolor", "mathbackground", "opacity",
      "fill-opacity", "font-size", "type", "target", "formtarget", "tabindex",
      "form", "method", "command", "preserveaspectratio", "orient", "refx",
      "refy", "font-weight", "font-stretch", "letter-spacing", "word-spacing",
      "kerning", "baseline-shift", "mathsize", "linethickness",
      "font-size-adjust", "enable-background", "rel", "role", "sandbox",
      "blocking", "controlslist", "notation", "columnalign", "rowalign",
      "charalign", "groupalign", "stackalign", "denomalign", "numalign",
      "columnlines", "rowlines", "crossout", "paint-order", "autocomplete",
      "dir", "draggable", "contenteditable", "spellcheck", "translate",
      "autocapitalize", "autocorrect", "enterkeyhint", "inputmode", "loading",
      "decoding", "fetchpriority", "crossorigin", "preload", "referrerpolicy",
      "formmethod", "enctype", "formenctype", "kind", "shape", "scope", "wrap",
      "popovertargetaction", "closedby", "shadowrootmode",
      "virtualkeyboardpolicy", "writingsuggestions", "capture", "hidden",
      "popover", "align", "valign", "clear", "scrolling", "frameborder",
      "rules", "frame", "valuetype", "http-equiv", "overflow", "cursor",
      "font-style", "font-variant", "direction", "unicode-bidi", "writing-mode",
      "dominant-baseline", "alignment-baseline", "text-anchor", "fill-rule",
      "clip-rule", "stroke-linecap", "stroke-linejoin", "vector-effect",
      "mask-type", "spreadmethod", "lengthadjust", "side", "spacing",
      "zoomandpan", "calcmode", "restart", "additive", "accumulate",
      "attributetype", "edgemode", "operator", "mode", "stitchtiles",
      "xchannelselector", "ychannelselector", "markerunits",
      "color-interpolation", "color-interpolation-filters", "color-rendering",
      "shape-rendering", "text-rendering", "image-rendering", "pointer-events",
      "gradientunits", "maskunits", "maskcontentunits", "filterunits",
      "clippathunits", "patternunits", "patterncontentunits", "primitiveunits",
      "mathvariant", "linebreak", "indentalign", "indentalignfirst",
      "indentalignlast", "linebreakstyle", "location", "longdivstyle",
      "xml:space", "xlink:show", "xlink:actuate", "xlink:type", "baseprofile",
      "arabic-form", "orientation"].indexOf(name) !== -1;
  }
  function judgeJsUnknownAttr(src, hiddenClassNames) {
    judgeKnownHtmlAttr("id");
    var result = { ids: {}, classes: {}, generic: false };
    var docIds = {}, m;
    var idRe = /\bid\s*=\s*["']([^"']+)["']/g;
    while ((m = idRe.exec(src)) !== null) docIds[m[1]] = true;
    var varIds = {}, varClasses = {};
    var varRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))(?=\s*(?:;|\n|,|\)|$))/g;
    while ((m = varRe.exec(src)) !== null) {
      if (m[2] || m[3]) varIds[m[1]] = m[2] || m[3];
      if (m[4] || m[5]) varClasses[m[1]] = m[4] || m[5];
    }
    var aliasRe = /\b([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*(?:;|\n|,)/g;
    while ((m = aliasRe.exec(src)) !== null) {
      if (varIds[m[2]]) varIds[m[1]] = varIds[m[2]];
      else if (docIds[m[2]]) varIds[m[1]] = m[2];
      if (varClasses[m[2]]) varClasses[m[1]] = varClasses[m[2]];
    }
    function splitTop(expr, sep) {
      var parts = [], cur = "", depth = 0, quote = "";
      for (var i = 0; i < expr.length; i++) {
        var ch = expr.charAt(i);
        if (quote) {
          cur += ch;
          if (ch === "\\") { cur += expr.charAt(i + 1); i += 1; }
          else if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue; }
        if ("([{".indexOf(ch) !== -1) depth += 1;
        if (")]}".indexOf(ch) !== -1) depth -= 1;
        if (depth === 0 && ch === sep) { parts.push(cur); cur = ""; continue; }
        cur += ch;
      }
      parts.push(cur);
      return parts;
    }
    var stringVars = {}, arrayVars = {}, objectVars = {};
    function unquote(tok) {
      tok = tok.trim();
      var q = tok.charAt(0);
      if ((q !== '"' && q !== "'" && q !== "`") || tok.length < 2
        || tok.charAt(tok.length - 1) !== q) return null;
      var body = tok.slice(1, -1), out = "";
      for (var i = 0; i < body.length; i++) {
        var ch = body.charAt(i);
        if (q === "`" && ch === "$" && body.charAt(i + 1) === "{") {
          var end = body.indexOf("}", i + 2);
          if (end === -1) return null;
          var inner = evalStringExpr(body.slice(i + 2, end));
          if (inner === null) return null;
          out += inner;
          i = end;
          continue;
        }
        if (ch === "\\" && i + 1 < body.length) {
          var n = body.charAt(i + 1);
          if (n === "x") { out += String.fromCharCode(parseInt(body.substr(i + 2, 2), 16) || 0); i += 3; }
          else if (n === "u" && body.charAt(i + 2) === "{") {
            var ue = body.indexOf("}", i + 3);
            if (ue === -1) return null;
            out += String.fromCharCode(parseInt(body.slice(i + 3, ue), 16) || 0);
            i = ue;
          } else if (n === "u") { out += String.fromCharCode(parseInt(body.substr(i + 2, 4), 16) || 0); i += 5; }
          else if (n === "n") { out += "\n"; i += 1; }
          else if (n === "t") { out += "\t"; i += 1; }
          else { out += n; i += 1; }
          continue;
        }
        out += ch;
      }
      return out;
    }
    function evalStringExpr(expr) {
      if (typeof expr !== "string") return null;
      expr = expr.trim();
      if (!expr || expr.length > 400) return null;
      if (expr.charAt(0) === "(" && expr.charAt(expr.length - 1) === ")") {
        var inner = evalStringExpr(expr.slice(1, -1));
        if (inner !== null) return inner;
      }
      var parts = splitTop(expr, "+");
      if (parts.length > 1) {
        var joined = "";
        for (var p = 0; p < parts.length; p++) {
          var pv = evalStringExpr(parts[p]);
          if (pv === null) return null;
          joined += pv;
        }
        return joined;
      }
      var lit = unquote(expr);
      if (lit !== null) return lit;
      if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
        return Object.prototype.hasOwnProperty.call(stringVars, expr)
          ? stringVars[expr] : null;
      }
      var mm = /^([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*([^\]]+)\])$/.exec(expr);
      if (mm && objectVars[mm[1]]) {
        var key = mm[2] || evalStringExpr(mm[3]);
        if (key !== null && Object.prototype.hasOwnProperty.call(objectVars[mm[1]], key)) {
          return objectVars[mm[1]][key];
        }
        return null;
      }
      mm = /^([A-Za-z_$][\w$]*)\s*\[\s*(\d+)\s*\]$/.exec(expr);
      if (mm && arrayVars[mm[1]]) return arrayVars[mm[1]][Number(mm[2])] || null;
      mm = /^(\[[\s\S]*\]|[A-Za-z_$][\w$]*)\s*\.\s*join\(\s*([^)]*)\)$/.exec(expr);
      if (mm) {
        var arr = null;
        if (mm[1].charAt(0) === "[") {
          arr = splitTop(mm[1].slice(1, -1), ",").map(evalStringExpr);
        } else arr = arrayVars[mm[1]] || null;
        var sep = mm[2].trim() ? evalStringExpr(mm[2]) : ",";
        if (!arr || sep === null || arr.indexOf(null) !== -1) return null;
        return arr.join(sep);
      }
      mm = /^String\.fromCharCode\(([\d\s,]+)\)$/.exec(expr);
      if (mm) {
        return mm[1].split(",").map(function (n) {
          return String.fromCharCode(Number(n));
        }).join("");
      }
      mm = /^(?:atob|decodeURIComponent|unescape|String)\(([\s\S]+)\)$/.exec(expr);
      if (mm) {
        var arg = evalStringExpr(mm[1]);
        if (arg === null) return null;
        try {
          if (expr.indexOf("atob") === 0) return atob(arg);
          if (expr.indexOf("decodeURIComponent") === 0) return decodeURIComponent(arg);
          if (expr.indexOf("unescape") === 0) return unescape(arg);
          return arg;
        } catch (e) { return null; }
      }
      mm = /^([\s\S]+)\.\s*(slice|substring|substr)\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?\)$/.exec(expr);
      if (mm) {
        var base = evalStringExpr(mm[1]);
        if (base === null) return null;
        var a1 = Number(mm[3]), a2 = mm[4] === undefined ? undefined : Number(mm[4]);
        return base[mm[2]](a1, a2);
      }
      mm = /^([\s\S]+)\.\s*replace\(\s*([^,]+),\s*([^)]+)\)$/.exec(expr);
      if (mm) {
        var rb = evalStringExpr(mm[1]), rf = evalStringExpr(mm[2]), rt = evalStringExpr(mm[3]);
        if (rb === null || rf === null || rt === null) return null;
        return rb.replace(rf, rt);
      }
      mm = /^([\s\S]+)\.\s*(toLowerCase|toUpperCase|trim)\(\)$/.exec(expr);
      if (mm) {
        var tb = evalStringExpr(mm[1]);
        return tb === null ? null : tb[mm[2]]();
      }
      mm = /^([\s\S]+)\.\s*concat\(([\s\S]+)\)$/.exec(expr);
      if (mm) {
        var cb = evalStringExpr(mm[1]);
        if (cb === null) return null;
        var cargs = splitTop(mm[2], ",");
        for (var c = 0; c < cargs.length; c++) {
          var cv = evalStringExpr(cargs[c]);
          if (cv === null) return null;
          cb += cv;
        }
        return cb;
      }
      return null;
    }
    var assignScan = /\b([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])\s*([^;\n<]+)/g;
    while ((m = assignScan.exec(src)) !== null) {
      var rhs = m[3].trim();
      if (m[2] === "+=") {
        var add = evalStringExpr(rhs);
        if (add !== null && stringVars[m[1]] !== undefined) stringVars[m[1]] += add;
        else delete stringVars[m[1]];
        continue;
      }
      if (rhs.charAt(0) === "[" && rhs.charAt(rhs.length - 1) === "]") {
        var items = splitTop(rhs.slice(1, -1), ",").map(evalStringExpr);
        if (items.indexOf(null) === -1) arrayVars[m[1]] = items;
        else delete arrayVars[m[1]];
      }
      if (rhs.charAt(0) === "{" && rhs.charAt(rhs.length - 1) === "}") {
        var obj = {}, okObj = true;
        splitTop(rhs.slice(1, -1), ",").forEach(function (pair) {
          var kv = splitTop(pair, ":");
          if (kv.length !== 2) { okObj = false; return; }
          var kk = kv[0].trim().replace(/^['"]|['"]$/g, "");
          var vv = evalStringExpr(kv[1]);
          if (vv === null) { okObj = false; return; }
          obj[kk] = vv;
        });
        if (okObj) objectVars[m[1]] = obj; else delete objectVars[m[1]];
      }
      var sval = evalStringExpr(rhs);
      if (sval !== null) stringVars[m[1]] = sval;
      else delete stringVars[m[1]];
    }
    function receiverTarget(receiver) {
      if (typeof receiver !== "string") return null;
      var tail = receiver.slice(-200);
      var gm = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
      if (gm) return { id: gm[1] || gm[2] };
      gm = /(?:querySelector(?:All)?\(\s*['"]\.([\w-]+)['"]\s*\)|getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\))\s*(?:\[[^\]]*\])?\s*$/.exec(tail);
      if (gm) return { cls: gm[1] || gm[2] };
      if (/\bdocument\s*\.\s*(?:body|documentElement|head)\s*$/.test(tail)) {
        return { generic: true };
      }
      var vm = /([A-Za-z_$][\w$]*)\s*(?:\[[^\]]*\])?\s*$/.exec(tail.trim());
      if (!vm) return { generic: true };
      if (varIds[vm[1]]) return { id: varIds[vm[1]] };
      if (varClasses[vm[1]]) return { cls: varClasses[vm[1]] };
      if (docIds[vm[1]]) return { id: vm[1] };
      return { varName: vm[1] };
    }
    function mark(target) {
      if (!target || target.generic || target.varName) result.generic = true;
      else if (target.id) result.ids[target.id] = true;
      else if (target.cls) result.classes[target.cls] = true;
      else result.generic = true;
    }
    function declsBad(decls) {
      return judgeDeclsUnknown(decls) || judgeDeclHidden(decls)
        || judgeDeclsBadVar(decls);
    }
    function attrBad(name, valueExpr) {
      if (name === null) return true;
      name = name.toLowerCase();
      if (!judgeKnownHtmlAttr(name)) return true;
      if (name === "hidden" || name === "popover") return true;
      if (name === "style") {
        var sv = valueExpr === undefined ? "" : evalStringExpr(valueExpr);
        return sv === null || declsBad(judgeParseDecls(sv));
      }
      if (name === "class") {
        var cv = valueExpr === undefined ? "" : evalStringExpr(valueExpr);
        if (cv === null) return true;
        return cv.split(/\s+/).some(function (c) {
          return hiddenClassNames && hiddenClassNames[c];
        });
      }
      if (name === "type" && valueExpr !== undefined) {
        var tv = evalStringExpr(valueExpr);
        if (tv !== null && tv.trim().toLowerCase() === "hidden") return true;
      }
      if (judgeAttrEnumName(name)) {
        if (valueExpr === undefined) return judgeAttrEnumBad(null, name, "");
        var ev = evalStringExpr(valueExpr);
        return ev !== null && judgeAttrEnumBad(null, name, ev);
      }
      return false;
    }
    function callArgs(openIndex) {
      var depth = 0, quote = "";
      for (var i = openIndex; i < src.length; i++) {
        var ch = src.charAt(i);
        if (quote) {
          if (ch === "\\") i += 1;
          else if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
        if ("([{".indexOf(ch) !== -1) depth += 1;
        if (")]}".indexOf(ch) !== -1) {
          depth -= 1;
          if (depth === 0) {
            return splitTop(src.slice(openIndex + 1, i), ",");
          }
        }
      }
      return null;
    }
    var fnDefs = [];
    var fnRe = /(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:function\s*)?)\s*\(([^)]*)\)\s*(=>)?\s*(\{)?/g;
    while ((m = fnRe.exec(src)) !== null) {
      var fname = m[1] || m[2];
      var params = m[3].split(",").map(function (s) {
        return s.trim().split("=")[0].trim();
      }).filter(Boolean);
      var bodyStart = fnRe.lastIndex, bodyEnd;
      if (m[5]) {
        var depth = 1, pos = bodyStart;
        while (pos < src.length && depth > 0) {
          if (src.charAt(pos) === "{") depth += 1;
          if (src.charAt(pos) === "}") depth -= 1;
          pos += 1;
        }
        bodyEnd = pos - 1;
      } else {
        var semi = src.indexOf(";", bodyStart);
        var nl = src.indexOf("\n", bodyStart);
        bodyEnd = semi === -1 ? (nl === -1 ? src.length : nl)
          : (nl === -1 ? semi : Math.min(semi, nl));
      }
      fnDefs.push({ name: fname, params: params,
        start: bodyStart, end: bodyEnd,
        body: src.slice(bodyStart, bodyEnd) });
    }
    function fnAt(index) {
      var found = null;
      fnDefs.forEach(function (fn) {
        if (index >= fn.start && index <= fn.end) found = fn;
      });
      return found;
    }
    var uses = [];
    var attrCallRe = /([^\n;{}>]{0,200}?)\.\s*(setAttribute|toggleAttribute|setAttributeNS|setAttributeNode|setNamedItem)\s*\(/g;
    while ((m = attrCallRe.exec(src)) !== null) {
      var method = m[2];
      var args = callArgs(m.index + m[0].length - 1);
      if (!args) continue;
      var target = receiverTarget(m[1]);
      if (method === "setAttributeNode" || method === "setNamedItem") {
        mark(target);
        continue;
      }
      var nameIdx = method === "setAttributeNS" ? 1 : 0;
      var nameExpr = args[nameIdx];
      var valueExpr = args[nameIdx + 1];
      if (method === "toggleAttribute" && valueExpr !== undefined
        && valueExpr.trim() === "false") continue;
      var fn = fnAt(m.index);
      var recvVar = target && target.varName;
      var nameVar = nameExpr && /^[A-Za-z_$][\w$]*$/.test(nameExpr.trim())
        ? nameExpr.trim() : null;
      if (fn && ((recvVar && fn.params.indexOf(recvVar) !== -1)
        || (nameVar && fn.params.indexOf(nameVar) !== -1))) {
        uses.push({ fn: fn, target: target,
          elemParam: recvVar ? fn.params.indexOf(recvVar) : -1,
          nameParam: nameVar ? fn.params.indexOf(nameVar) : -1,
          nameExpr: nameExpr, valueExpr: valueExpr });
        continue;
      }
      if (attrBad(nameExpr === undefined ? null : evalStringExpr(nameExpr),
        valueExpr)) mark(target);
    }
    var knownProps = {};
    ("textContent innerHTML outerHTML innerText className classList style "
    + "dataset hidden id title lang dir tabIndex accessKey draggable "
    + "contentEditable spellCheck translate inert popover value checked "
    + "selected disabled readOnly required placeholder name type src href alt "
    + "width height open controls autoplay loop muted volume currentTime "
    + "playbackRate poster preload crossOrigin referrerPolicy loading "
    + "decoding fetchPriority slot part nonce role ariaHidden enterKeyHint "
    + "inputMode autocapitalize autocorrect virtualKeyboardPolicy "
    + "writingSuggestions popoverTargetAction closedBy command "
    + "ariaExpanded ariaChecked ariaPressed ariaSelected ariaCurrent "
    + "ariaHasPopup ariaInvalid ariaLive ariaOrientation ariaSort "
    + "ariaAutoComplete ariaModal ariaReadOnly ariaRequired ariaBusy "
    + "ariaAtomic ariaDisabled ariaGrabbed ariaMultiLine "
    + "ariaMultiSelectable").split(/\s+/)
      .forEach(function (p) { knownProps[p] = true; });
    function propBad(prop, valueExpr) {
      if (prop === null) return true;
      if (/^on[a-z]+$/.test(prop)) {
        return !(judgeKnownHtmlAttr.set && judgeKnownHtmlAttr.events
          && judgeKnownHtmlAttr.events[prop.slice(2)]);
      }
      if (prop === "hidden" || prop === "popover") {
        return !(valueExpr !== undefined && valueExpr.trim() === "false");
      }
      if (prop === "className") return attrBad("class", valueExpr);
      if (prop === "style") return attrBad("style", valueExpr);
      if (prop === "type") return attrBad("type", valueExpr);
      var enumProps = { dir: "dir", draggable: "draggable",
        contentEditable: "contenteditable", spellCheck: "spellcheck",
        translate: "translate", autocapitalize: "autocapitalize",
        autocorrect: "autocorrect", enterKeyHint: "enterkeyhint",
        inputMode: "inputmode", loading: "loading", decoding: "decoding",
        fetchPriority: "fetchpriority", referrerPolicy: "referrerpolicy",
        crossOrigin: "crossorigin", preload: "preload", role: "role",
        virtualKeyboardPolicy: "virtualkeyboardpolicy",
        writingSuggestions: "writingsuggestions",
        popoverTargetAction: "popovertargetaction", closedBy: "closedby",
        command: "command", ariaHidden: "aria-hidden",
        ariaExpanded: "aria-expanded", ariaChecked: "aria-checked",
        ariaPressed: "aria-pressed", ariaSelected: "aria-selected",
        ariaCurrent: "aria-current", ariaHasPopup: "aria-haspopup",
        ariaInvalid: "aria-invalid", ariaLive: "aria-live",
        ariaOrientation: "aria-orientation", ariaSort: "aria-sort",
        ariaAutoComplete: "aria-autocomplete", ariaModal: "aria-modal",
        ariaReadOnly: "aria-readonly", ariaRequired: "aria-required",
        ariaBusy: "aria-busy", ariaAtomic: "aria-atomic",
        ariaDisabled: "aria-disabled", ariaGrabbed: "aria-grabbed",
        ariaMultiLine: "aria-multiline",
        ariaMultiSelectable: "aria-multiselectable" };
      if (enumProps[prop]) {
        if (valueExpr === undefined) return false;
        var pv = valueExpr.trim();
        if (pv === "true" || pv === "false" || pv === "null") return false;
        var dm = /^\{[^}]*\bvalue\s*:\s*([^,}]+)/.exec(pv);
        if (dm) pv = dm[1].trim();
        var ps = evalStringExpr(pv);
        if (ps === null) return false;
        if (prop === "contentEditable" && ps.toLowerCase() === "inherit") return false;
        return judgeAttrEnumBad(null, enumProps[prop], ps);
      }
      return !knownProps[prop];
    }
    var computedRe = /([^\n;{}>]{0,200}?)\[\s*([^\]]{1,160})\]\s*(\+?=)(?![=>])/g;
    while ((m = computedRe.exec(src)) !== null) {
      var ctarget = receiverTarget(m[1]);
      if (!ctarget || (!ctarget.id && !ctarget.cls)) {
        var cfn = fnAt(m.index);
        var crecVar = ctarget && ctarget.varName;
        var cnameVar = /^[A-Za-z_$][\w$]*$/.test(m[2].trim())
          ? m[2].trim() : null;
        if (cfn && crecVar && cfn.params.indexOf(crecVar) !== -1) {
          var restC = src.slice(computedRe.lastIndex);
          var semiC = restC.search(/[;\n]/);
          uses.push({ fn: cfn, target: ctarget,
            elemParam: cfn.params.indexOf(crecVar),
            nameParam: cnameVar ? cfn.params.indexOf(cnameVar) : -1,
            nameExpr: m[2], valueExpr: semiC === -1 ? restC : restC.slice(0, semiC),
            prop: true });
        }
        continue;
      }
      var rest = src.slice(computedRe.lastIndex);
      var semi = rest.search(/[;\n]/);
      var cvalue = semi === -1 ? rest : rest.slice(0, semi);
      if (propBad(evalStringExpr(m[2]), cvalue)) mark(ctarget);
    }
    var directRe = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*\.\s*([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])/g;
    while ((m = directRe.exec(src)) !== null) {
      var dtarget = (m[1] || m[2]) ? { id: m[1] || m[2] }
        : varIds[m[3]] ? { id: varIds[m[3]] }
        : varClasses[m[3]] ? { cls: varClasses[m[3]] }
        : docIds[m[3]] ? { id: m[3] } : null;
      if (!dtarget) {
        var dfn = fnAt(m.index);
        var frest = src.slice(directRe.lastIndex);
        var fsemi = frest.search(/[;\n]/);
        var fvalue = fsemi === -1 ? frest : frest.slice(0, fsemi);
        if (dfn && m[3] && dfn.params.indexOf(m[3]) !== -1
          && propBad(m[4], fvalue)) {
          uses.push({ fn: dfn, target: { varName: m[3] },
            elemParam: dfn.params.indexOf(m[3]), nameParam: -1,
            nameExpr: JSON.stringify(m[4]), valueExpr: fvalue, prop: true });
        }
        continue;
      }
      var drest = src.slice(directRe.lastIndex);
      var dsemi = drest.search(/[;\n]/);
      var dvalue = dsemi === -1 ? drest : drest.slice(0, dsemi);
      if (propBad(m[4], dvalue)) mark(dtarget);
    }
    var assignRe = /(?:Object\.assign|Reflect\.set|Object\.defineProperty)\s*\(/g;
    while ((m = assignRe.exec(src)) !== null) {
      var aargs = callArgs(m.index + m[0].length - 1);
      if (!aargs || !aargs.length) continue;
      var atarget = receiverTarget(aargs[0]);
      if (!atarget || (!atarget.id && !atarget.cls)) continue;
      if (/Object\.assign/.test(m[0])) {
        var objText = (aargs[1] || "").trim();
        if (objText.charAt(0) !== "{") { mark(atarget); continue; }
        var pairs = splitTop(objText.slice(1, -1), ",");
        var any = false;
        pairs.forEach(function (pair) {
          var km2 = /^\s*(\[[^\]]+\]|'[^']*'|"[^"]*"|[A-Za-z_$][\w$]*)\s*:\s*([\s\S]*)$/.exec(pair);
          if (!km2) return;
          any = true;
          var kkey = km2[1].trim();
          var kprop = kkey.charAt(0) === "["
            ? evalStringExpr(kkey.slice(1, -1))
            : kkey.replace(/^[\'"]|[\'"]$/g, "");
          if (propBad(kprop, km2[2])) mark(atarget);
        });
        if (!any) mark(atarget);
      } else if (propBad(aargs[1] === undefined ? null
        : evalStringExpr(aargs[1]), aargs[2])) {
        mark(atarget);
      }
    }
    uses.forEach(function (use) {
      var callRe = new RegExp("\\b" + use.fn.name.replace(/\$/g, "\\$")
        + "\\s*\\(", "g");
      var call;
      while ((call = callRe.exec(src)) !== null) {
        if (/function\s*$/.test(src.slice(Math.max(0, call.index - 12), call.index))) continue;
        if (call.index >= use.fn.start && call.index <= use.fn.end) continue;
        var cargs = callArgs(call.index + call[0].length - 1);
        if (!cargs) continue;
        var target = use.target;
        if (use.elemParam >= 0) {
          target = cargs[use.elemParam] !== undefined
            ? receiverTarget(cargs[use.elemParam]) : { generic: true };
        }
        var name = use.nameParam >= 0
          ? (cargs[use.nameParam] !== undefined
            ? evalStringExpr(cargs[use.nameParam]) : null)
          : evalStringExpr(use.nameExpr);
        var bad = use.prop ? propBad(name, use.valueExpr)
          : attrBad(name, use.valueExpr);
        if (bad) mark(target);
      }
    });
    if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(src)
      && /['"`][^'"`]{0,300}\bsetAttribute\b/.test(src)) {
      result.generic = true;
    }
    return result;
  }
  function judgeSplitTop(text, delim) {
    var parts = [], depth = 0, quote = "", start = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (quote) { if (ch === quote && text.charAt(i - 1) !== "\\") quote = ""; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === "(" || ch === "[") depth += 1;
      if (ch === ")" || ch === "]") depth -= 1;
      if (depth === 0 && text.startsWith(delim, i)
        && (delim === "," || (/\s/.test(text.charAt(i - 1) || " ")
          && /\s/.test(text.charAt(i + delim.length) || " ")))) {
        parts.push(text.slice(start, i));
        i += delim.length - 1;
        start = i + 1;
      }
    }
    parts.push(text.slice(start));
    return parts;
  }
  function judgeInvertCond(cond) { return cond === 0 ? 2 : cond === 2 ? 0 : 1; }
  function judgeLengthPx(value) {
    var m = /^(-?[\d.]+)(px|em|rem|in|cm|mm|pt|pc|q)?$/.exec((value || "").trim());
    if (!m) return null;
    var n = parseFloat(m[1]);
    var factor = { px: 1, em: 16, rem: 16, "in": 96, cm: 37.8, mm: 3.78,
      pt: 1.333, pc: 16, q: 0.945 }[m[2] || "px"];
    return n * factor;
  }
  function judgeSizeCond(kind, mode, value) {
    var px = judgeLengthPx(value);
    if (px === null) return 1;
    if (kind === "width") {
      if (mode === "min") return px <= 240 ? 0 : px <= 2560 ? 1 : 2;
      if (mode === "max") return px >= 1600 ? 0 : px >= 200 ? 1 : 2;
      return px >= 200 && px <= 2560 ? 1 : 2;
    }
    if (mode === "min") return px <= 320 ? 0 : px <= 1600 ? 1 : 2;
    if (mode === "max") return px >= 1200 ? 0 : px >= 240 ? 1 : 2;
    return px >= 240 && px <= 1600 ? 1 : 2;
  }
  function judgeFeatureCond(expr) {
    var range = /^([\w-]+)\s*(<=|>=|<|>|=)\s*(\S+)$/.exec(expr);
    var range2 = /^(-?[\d.]+[a-z%]*)\s*(<=|>=|<|>|=)\s*([\w-]+)(?:\s*(<=|>=|<|>|=)\s*(\S+))?$/.exec(expr);
    function sizeKind(name) {
      if (/width|inline-size/.test(name)) return "width";
      if (/height|block-size/.test(name)) return "height";
      return null;
    }
    function opMode(op, flipped) {
      if (op === "=") return "exact";
      var isMin = (op === ">=" || op === ">");
      return (isMin !== flipped) ? "min" : "max";
    }
    if (range && sizeKind(range[1])) {
      return judgeSizeCond(sizeKind(range[1]), opMode(range[2], false), range[3]);
    }
    if (range2 && sizeKind(range2[3])) {
      var cond = judgeSizeCond(sizeKind(range2[3]), opMode(range2[2], true), range2[1]);
      if (range2[4]) {
        cond = Math.max(cond,
          judgeSizeCond(sizeKind(range2[3]), opMode(range2[4], false), range2[5]));
      }
      return cond;
    }
    var m = /^([\w-]+)(?:\s*:\s*(.+))?$/.exec(expr);
    if (!m) return 2;
    var name = m[1], value = (m[2] || "").trim();
    var sizeM = /^(min-|max-)?(width|height|device-width|device-height|inline-size|block-size)$/.exec(name);
    if (sizeM) {
      if (!value) return 0;
      return judgeSizeCond(sizeKind(name),
        sizeM[1] === "min-" ? "min" : sizeM[1] === "max-" ? "max" : "exact", value);
    }
    var enums = {
      "orientation": ["portrait", "landscape"],
      "prefers-color-scheme": ["light", "dark"],
      "prefers-contrast": ["more", "less", "custom", "no-preference"],
      "prefers-reduced-motion": ["reduce", "no-preference"],
      "prefers-reduced-transparency": ["reduce", "no-preference"],
      "prefers-reduced-data": ["reduce", "no-preference"],
      "forced-colors": ["active", "none"],
      "inverted-colors": ["inverted", "none"],
      "hover": ["hover", "none"], "any-hover": ["hover", "none"],
      "pointer": ["fine", "coarse", "none"],
      "any-pointer": ["fine", "coarse", "none"],
      "display-mode": ["browser", "fullscreen", "minimal-ui", "standalone",
        "window-controls-overlay", "picture-in-picture"],
      "color-gamut": ["srgb", "p3", "rec2020"],
      "dynamic-range": ["standard", "high"],
      "video-dynamic-range": ["standard", "high"],
      "update": ["none", "slow", "fast"],
      "overflow-block": ["none", "scroll", "optional-paged", "paged"],
      "overflow-inline": ["none", "scroll"],
      "environment-blending": ["opaque", "additive", "subtractive"],
      "nav-controls": ["none", "back"],
      "device-posture": ["continuous", "folded"]
    };
    if (enums[name]) {
      if (!value) return 1;
      return enums[name].indexOf(value) !== -1 ? 1 : 2;
    }
    if (/^(min-|max-)?(aspect-ratio|device-aspect-ratio)$/.test(name)) {
      return /^[\d.]+\s*(\/\s*[\d.]+)?$/.test(value) ? 1 : 2;
    }
    if (/^(min-|max-)?resolution$/.test(name)) {
      var res = /^([\d.]+)(dppx|dpi|dpcm|x)$/.exec(value);
      if (!res) return 2;
      var dppx = parseFloat(res[1]) * (res[2] === "dpi" ? 1 / 96
        : res[2] === "dpcm" ? 2.54 / 96 : 1);
      if (name.indexOf("min-") === 0 && dppx <= 1) return 0;
      return 1;
    }
    if (name === "scripting") {
      return value === "enabled" ? 0 : value === "initial-only" ? 1 : 2;
    }
    if (name === "color" || name === "color-index") {
      return !value || parseFloat(value) >= 1 ? 0 : 2;
    }
    if (name === "monochrome") return value === "0" ? 0 : 2;
    if (name === "grid") return value === "0" ? 0 : 2;
    if (name === "scan") return 2;
    if (name === "horizontal-viewport-segments"
      || name === "vertical-viewport-segments") {
      return value === "1" ? 0 : /^[\d]+$/.test(value) ? 1 : 2;
    }
    return 1;
  }
  function judgeSupportsCond(expr) {
    if (/^selector\(/.test(expr)) {
      var pseudos = expr.match(/::?[a-z-]+/g) || [];
      var known = [":hover", ":focus", ":active", ":visited", ":link", ":target",
        ":checked", ":disabled", ":enabled", ":first-child", ":last-child",
        ":nth-child", ":nth-of-type", ":first-of-type", ":last-of-type",
        ":only-child", ":only-of-type", ":empty", ":root", ":has", ":not",
        ":is", ":where", ":focus-within", ":focus-visible", ":required",
        ":optional", ":valid", ":invalid", ":read-only", ":placeholder-shown",
        ":default", ":indeterminate", ":in-range", ":out-of-range", ":scope",
        "::before", "::after", "::first-line", "::first-letter", "::marker",
        "::placeholder", "::selection", ":any-link", ":autofill", ":defined",
        ":dir", ":fullscreen", ":host", ":lang", ":modal", ":nth-last-child",
        ":nth-last-of-type", ":popover-open", ":target-within", ":user-invalid",
        ":user-valid", "::backdrop", "::file-selector-button", "::grammar-error",
        "::spelling-error", "::target-text"];
      return pseudos.every(function (p) { return known.indexOf(p) !== -1; }) ? 0 : 1;
    }
    if (/^font-(tech|format)\(/.test(expr)) return 1;
    if (/^[a-z-]+\(/.test(expr)) return 1;
    var m = /^(--[\w-]+|-?[a-z][\w-]*)\s*:\s*(.+)$/.exec(expr);
    if (!m) return 2;
    var prop = m[1].replace(/^-(webkit|moz|ms|o)-/, "");
    var value = m[2].trim();
    var enums = {
      "display": ["none", "block", "inline", "inline-block", "flex", "inline-flex",
        "grid", "inline-grid", "contents", "flow-root", "table", "table-row",
        "table-cell", "list-item", "run-in", "inline-table", "table-caption",
        "table-column", "table-column-group", "table-header-group",
        "table-footer-group", "table-row-group", "ruby", "ruby-base",
        "ruby-text", "ruby-base-container", "ruby-text-container", "masonry",
        "box", "inline-box", "flexbox", "inline-flexbox"],
      "visibility": ["visible", "hidden", "collapse"],
      "position": ["static", "relative", "absolute", "fixed", "sticky", "running"],
      "overflow": ["visible", "hidden", "scroll", "auto", "clip", "overlay", "paged-x", "paged-y"],
      "overflow-x": ["visible", "hidden", "scroll", "auto", "clip", "overlay"],
      "overflow-y": ["visible", "hidden", "scroll", "auto", "clip", "overlay"],
      "content-visibility": ["visible", "hidden", "auto"],
      "pointer-events": ["auto", "none", "visiblepainted", "visiblefill",
        "visiblestroke", "visible", "painted", "fill", "stroke", "all",
        "bounding-box"],
      "user-select": ["auto", "none", "text", "all", "contain"],
      "object-fit": ["fill", "contain", "cover", "none", "scale-down"],
      "container-type": ["normal", "size", "inline-size", "scroll-state"],
      "color-scheme": ["normal", "light", "dark", "light dark", "dark light",
        "only light", "only dark"]
    };
    if (prop.indexOf("--") === 0) return 0;
    if (["inherit", "initial", "unset", "revert", "revert-layer"].indexOf(value) !== -1) {
      return (enums[prop] || judgeKnownCssProp(prop)) ? 0 : 1;
    }
    if (value.indexOf("var(--") !== -1) return 1;
    value = value.replace(/^-(webkit|moz|ms|o)-/, "");
    if (enums[prop]) {
      if (enums[prop].indexOf(value) !== -1) return 0;
      if (prop === "display" && value.split(/\s+/).every(function (w) {
        return ["block", "inline", "flow", "flow-root", "flex", "grid",
          "list-item", "table", "ruby"].indexOf(w) !== -1;
      })) return 0;
      return /^[a-z][\w-]*(\s+[a-z][\w-]*)*$/.test(value) ? 1 : 2;
    }
    if (!judgeKnownCssProp(prop)) return 1;
    if (/^-?[\d.]+(px|em|rem|%|vh|vw|vmin|vmax|ch|ex|fr|s|ms|deg)?$/.test(value)
      || /^#[0-9a-f]{3,8}$/.test(value)
      || /^(rgb|rgba|hsl|hsla|calc|min|max|clamp|color-mix|linear-gradient|radial-gradient|url)\(/.test(value)) {
      return 0;
    }
    if (/^[a-z][\w-]*\(/.test(value)) return 1;
      if (/^-?[\d.]+[a-z%]+$/.test(value)) return 1;
      return /^[a-z][\w-]*(\s+[a-z][\w-]*)*$/.test(value) ? 1 : 2;
  }
  function judgeCondExpr(expr, mode) {
    expr = expr.trim().toLowerCase();
    if (/^not[\s(]/.test(expr)) {
      return judgeInvertCond(judgeCondExpr(expr.slice(3), mode));
    }
    var ors = judgeSplitTop(expr, "or");
    if (ors.length > 1) {
      return Math.min.apply(null, ors.map(function (part) {
        return judgeCondExpr(part, mode);
      }));
    }
    var ands = judgeSplitTop(expr, "and");
    if (ands.length > 1) {
      return Math.max.apply(null, ands.map(function (part) {
        return judgeCondExpr(part, mode);
      }));
    }
    if (expr.charAt(0) === "(" && expr.charAt(expr.length - 1) === ")") {
      var depth = 0, wraps = true;
      for (var i = 0; i < expr.length; i++) {
        if (expr.charAt(i) === "(") depth += 1;
        if (expr.charAt(i) === ")") depth -= 1;
        if (depth === 0 && i < expr.length - 1) { wraps = false; break; }
      }
      if (wraps) return judgeCondExpr(expr.slice(1, -1), mode);
    }
    if (mode === "supports") return judgeSupportsCond(expr);
    if (mode === "container" && /^[a-z-]+\(/.test(expr)) return 1;
    if (mode === "media" && /^[a-z-]+\(/.test(expr)) return 1;
    return judgeFeatureCond(expr);
  }
  function judgeMediaCond(query) {
    var branches = judgeSplitTop(query.trim().toLowerCase(), ",");
    return Math.min.apply(null, branches.map(function (branch) {
      branch = branch.trim();
      if (/^not[\s(]/.test(branch)) {
        return judgeInvertCond(judgeMediaCond(branch.slice(3)));
      }
      branch = branch.replace(/^only\s+/, "");
      if (!branch) return 2;
      if (branch.charAt(0) === "(") return judgeCondExpr(branch, "media");
      var m = /^([a-z-]+)\s*(.*)$/.exec(branch);
      if (!m) return 2;
      var typeCond = (m[1] === "screen" || m[1] === "all") ? 0
        : ["print", "speech", "braille", "embossed", "tty"].indexOf(m[1]) !== -1
          ? 2 : 1;
      var rest = m[2].trim().replace(/^and\s+/, "");
      if (!rest) return typeCond;
      return Math.max(typeCond, judgeCondExpr(rest, "media"));
    }));
  }
  function judgeAtRuleCond(prelude) {
    var m = /^@([\w-]+)\s*([\s\S]*)$/.exec(prelude.trim());
    if (!m) return 2;
    var name = m[1].toLowerCase(), rest = m[2].trim();
    if (name === "media") return judgeMediaCond(rest);
    if (name === "supports") return judgeCondExpr(rest, "supports");
    if (name === "container") {
      var start = rest.search(/\(|style\(|scroll-state\(/);
      if (start === -1) return 1;
      return judgeCondExpr(rest.slice(start), "container");
    }
    if (name === "layer") return 0;
    if (name === "scope") return 1;
    if (["charset", "counter-style", "font-face", "font-feature-values",
      "font-palette-values", "keyframes", "namespace", "page", "position-try",
      "property", "starting-style", "view-transition"].indexOf(
        name.replace(/^-(webkit|moz|ms|o)-/, "")) !== -1) return 2;
    return 1;
  }
  function judgeParseCss(css, cond, group, parentSel, rules, state) {
    var i = 0, declText = "";
    function flushDecls() {
      if (parentSel && declText.indexOf(":") !== -1) {
        var sel = parentSel.trim();
        var checkedRule = /:checked\b/.test(sel);
        if (sel && sel !== ":scope" && sel !== "&" && sel.indexOf("&") === -1
          && (checkedRule
            || !/:(hover|focus|active|visited|link|target|disabled|enabled|focus-within|focus-visible)\b/.test(sel))) {
          var spec = (sel.match(/#/g) || []).length * 100
            + (sel.match(/\./g) || []).length * 10
            + (sel.match(/:[a-z-]+/g) || []).length * 10
            + (sel.match(/(^|[\s>+~])[a-zA-Z]/g) || []).length;
          var ruleCond = cond, ruleGroup = group;
          if (checkedRule && cond === 0) {
            ruleCond = 1;
            ruleGroup = ++state.groupSeq;
          }
          rules.push({ selector: sel, decls: judgeParseDecls(declText),
            order: state.order++, spec: spec, cond: ruleCond, group: ruleGroup });
        }
      }
      declText = "";
    }
    while (i < css.length) {
      var start = i, depth = 0, quote = "", found = "";
      while (i < css.length) {
        var ch = css.charAt(i);
        if (quote) { if (ch === quote && css.charAt(i - 1) !== "\\") quote = ""; i++; continue; }
        if (ch === '"' || ch === "'") { quote = ch; i++; continue; }
        if (ch === "(" || ch === "[") depth += 1;
        if (ch === ")" || ch === "]") depth -= 1;
        if (depth === 0 && (ch === "{" || ch === ";" || ch === "}")) { found = ch; break; }
        i++;
      }
      var prelude = css.slice(start, i).trim();
      if (found !== "{") {
        if (prelude) declText += prelude + ";";
        i++;
        continue;
      }
      var braceDepth = 1, j = i + 1;
      quote = "";
      while (j < css.length && braceDepth > 0) {
        var c2 = css.charAt(j);
        if (quote) { if (c2 === quote && css.charAt(j - 1) !== "\\") quote = ""; j++; continue; }
        if (c2 === '"' || c2 === "'") { quote = c2; j++; continue; }
        if (c2 === "{") braceDepth += 1;
        if (c2 === "}") braceDepth -= 1;
        j++;
      }
      var block = css.slice(i + 1, j - 1);
      flushDecls();
      if (prelude.charAt(0) === "@") {
        var cond2 = Math.max(cond, judgeAtRuleCond(prelude));
        if (cond2 < 2) {
          var group2 = cond2 === 1 && cond === 0 ? ++state.groupSeq : group;
          judgeParseCss(block, cond2, group2, parentSel, rules, state);
        }
      } else if (prelude) {
        judgeSplitTop(prelude, ",").forEach(function (sel) {
          sel = sel.trim();
          if (!sel) return;
          var combined = !parentSel ? sel
            : sel.indexOf("&") !== -1 ? sel.split("&").join(parentSel)
            : parentSel + " " + sel;
          judgeParseCss(block, cond, group, combined, rules, state);
        });
      }
      i = j;
    }
    flushDecls();
  }
  function judgeDecodeDataCss(href) {
    var m = /^data:([^,]*),([\s\S]*)$/i.exec(href);
    if (!m) return null;
    var meta = m[1].toLowerCase().split(";");
    var mime = meta[0].trim();
    if (mime && mime !== "text/css") return null;
    var data = m[2];
    try {
      if (meta.indexOf("base64") !== -1) {
        var bin = atob(data.replace(/\s/g, ""));
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder("utf-8").decode(bytes);
      }
      return decodeURIComponent(data);
    } catch (e) { return null; }
  }
  function judgeExternalCss(href) {
    var url = String(href || "").trim();
    if (!url || url.charAt(0) === "#") return { kind: "ignore" };
    if (/^javascript:/i.test(url)) return { kind: "ignore" };
    var host = /^(?:https?:)?\/\/([^/?#:]+)/i.exec(url);
    if (host && host[1].toLowerCase() === "fonts.googleapis.com") {
      return { kind: "ignore" };
    }
    if (/^data:/i.test(url)) {
      var css = judgeDecodeDataCss(url);
      return css === null ? { kind: "unknown" } : { kind: "css", css: css };
    }
    return { kind: "unknown" };
  }
  function judgeApplyExternalCss(href, cond, rules, state, depth) {
    if (cond >= 2) return;
    var ext = judgeExternalCss(href);
    if (ext.kind === "ignore") return;
    if (ext.kind === "unknown" || depth >= 3) {
      rules.externalUnknown = true;
      return;
    }
    var css = judgeCssImports(ext.css.replace(/\/\*[\s\S]*?\*\//g, ""),
      cond, rules, state, depth + 1);
    var group = cond === 1 ? ++state.groupSeq : 0;
    judgeParseCss(css, cond, group, null, rules, state);
  }
  function judgeCssImports(css, cond, rules, state, depth) {
    var out = "", stack = [], boundary = -1, copied = 0;
    var paren = 0, quote = "", i = 0;
    while (i < css.length) {
      var ch = css.charAt(i);
      if (quote) {
        if (ch === quote && css.charAt(i - 1) !== "\\") quote = "";
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; i++; continue; }
      if (ch === "(") { paren++; i++; continue; }
      if (ch === ")") { paren = Math.max(0, paren - 1); i++; continue; }
      if (paren === 0 && ch === "@"
        && /^@import(?![\w-])/i.test(css.slice(i, i + 8))) {
        var j = i, innerQuote = "", innerParen = 0;
        while (j < css.length) {
          var c2 = css.charAt(j);
          if (innerQuote) {
            if (c2 === innerQuote && css.charAt(j - 1) !== "\\") innerQuote = "";
            j++;
            continue;
          }
          if (c2 === '"' || c2 === "'") { innerQuote = c2; j++; continue; }
          if (c2 === "(") innerParen++;
          if (c2 === ")") innerParen = Math.max(0, innerParen - 1);
          if (innerParen === 0 && (c2 === ";" || c2 === "}")) break;
          j++;
        }
        var statement = css.slice(i, j);
        var m = /^@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([\s\S]*?))\s*\)|"([^"]*)"|'([^']*)')\s*([\s\S]*)$/i
          .exec(statement);
        if (m) {
          var href = m[1] || m[2] || (m[3] || "").trim() || m[4] || m[5] || "";
          var tail = String(m[6] || ""), supportsCond = 0, media = "";
          for (var ti = 0; ti < tail.length; ti++) {
            var sup = /^supports\s*\(/i.exec(tail.slice(ti));
            if (!sup || (ti > 0 && /[\w-]/.test(tail.charAt(ti - 1)))) {
              media += tail.charAt(ti);
              continue;
            }
            var sDepth = 1, sQuote = "", sEnd = ti + sup[0].length;
            while (sEnd < tail.length && sDepth > 0) {
              var sc = tail.charAt(sEnd);
              if (sQuote) {
                if (sc === sQuote && tail.charAt(sEnd - 1) !== "\\") sQuote = "";
              } else if (sc === '"' || sc === "'") sQuote = sc;
              else if (sc === "(") sDepth += 1;
              else if (sc === ")") sDepth -= 1;
              sEnd++;
            }
            if (sDepth > 0) {
              supportsCond = Math.max(supportsCond, 1);
              media += " ";
              break;
            }
            var inner = tail.slice(ti + sup[0].length, sEnd - 1).trim();
            supportsCond = Math.max(supportsCond,
              inner ? judgeCondExpr(inner, "supports") : 1);
            media += " ";
            ti = sEnd - 1;
          }
          media = media.replace(/\blayer(?:\s+[\w-]+)?\b/gi, " ").trim();
          var enclosing = stack.reduce(function (acc, value) {
            return Math.max(acc, value);
          }, cond);
          var cond2 = Math.max(enclosing, supportsCond,
            media ? judgeMediaCond(media) : 0);
          judgeApplyExternalCss(href, cond2, rules, state, depth);
          out += css.slice(copied, i);
          i = css.charAt(j) === ";" ? j + 1 : j;
          copied = i;
          boundary = i - 1;
          continue;
        }
      }
      if (paren === 0 && ch === "{") {
        var prelude = css.slice(boundary + 1, i).trim();
        stack.push(prelude.charAt(0) === "@" ? judgeAtRuleCond(prelude) : 0);
        boundary = i;
      } else if (paren === 0 && ch === "}") {
        stack.pop();
        boundary = i;
      } else if (paren === 0 && ch === ";") {
        boundary = i;
      }
      i++;
    }
    return out + css.slice(copied);
  }
  function judgeJsLinkCss(src, links, rules, state) {
    var scripts = [];
    var sm, scriptRe = /<script[^>]*>([\s\S]*?)<\/script\s*>/gi;
    while ((sm = scriptRe.exec(src)) !== null) scripts.push(sm[1]);
    var handlerRe = /\bon\w+\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    while ((sm = handlerRe.exec(src)) !== null) scripts.push(sm[1] || sm[2] || "");
    var js = scripts.length ? scripts.join("\n;\n") : src;
    if (!links.length && !/<link|createElement\(\s*['"]link['"]/i.test(js)) {
      return;
    }
    function splitTop(expr, sep) {
      var parts = [], cur = "", depth = 0, quote = "";
      for (var i = 0; i < expr.length; i++) {
        var ch = expr.charAt(i);
        if (quote) {
          cur += ch;
          if (ch === "\\") { cur += expr.charAt(i + 1); i += 1; }
          else if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue; }
        if ("([{".indexOf(ch) !== -1) depth += 1;
        if (")]}".indexOf(ch) !== -1) depth -= 1;
        if (ch === sep && depth === 0) { parts.push(cur); cur = ""; continue; }
        cur += ch;
      }
      parts.push(cur);
      return parts;
    }
    function unquote(text) {
      return text.replace(/\\(x[0-9a-fA-F]{2}|u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|.)/g,
        function (whole, esc) {
          if (esc.charAt(0) === "x") return String.fromCharCode(parseInt(esc.slice(1), 16));
          if (esc.charAt(0) === "u") {
            return String.fromCodePoint(parseInt(esc.replace(/[u{}]/g, ""), 16));
          }
          return { n: "\n", t: "\t", r: "\r" }[esc] || esc;
        });
    }
    var stringVars = {}, arrayVars = {}, objectVars = {};
    function evalExpr(expr, depth) {
      if (expr === undefined || expr === null || (depth || 0) > 8) return null;
      expr = String(expr).trim().replace(/;$/, "").trim();
      if (!expr) return null;
      var parts = splitTop(expr, "+");
      if (parts.length > 1) {
        if (parts.some(function (part) {
          return /^""$|^''$/.test(part.trim());
        })) return null;
        var joined = "";
        for (var i = 0; i < parts.length; i++) {
          var piece = evalExpr(parts[i], (depth || 0) + 1);
          if (piece === null) return null;
          joined += piece;
        }
        return joined;
      }
      var m = /^"((?:[^"\\]|\\.)*)"$/.exec(expr) || /^'((?:[^'\\]|\\.)*)'$/.exec(expr);
      if (m) return unquote(m[1]);
      m = /^`([\s\S]*)`$/.exec(expr);
      if (m) {
        var bad = false;
        var out = m[1].replace(/\$\{([^}]*)\}/g, function (whole, inner) {
          var value = evalExpr(inner, (depth || 0) + 1);
          if (value === null) { bad = true; return ""; }
          return value;
        });
        return bad ? null : unquote(out);
      }
      if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
        return Object.prototype.hasOwnProperty.call(stringVars, expr)
          ? stringVars[expr] : null;
      }
      m = /^([A-Za-z_$][\w$]*)\s*\.\s*([A-Za-z_$][\w$]*)$/.exec(expr);
      if (m && objectVars[m[1]]
        && Object.prototype.hasOwnProperty.call(objectVars[m[1]], m[2])) {
        return objectVars[m[1]][m[2]];
      }
      m = /^\(\s*([\s\S]*)\s*\)$/.exec(expr);
      if (m) return evalExpr(m[1], (depth || 0) + 1);
      m = /^(?:String\s*\.\s*)?fromCharCode\s*\(([\s\S]*)\)$/.exec(expr);
      if (m) {
        var codes = splitTop(m[1], ",").map(function (part) {
          return parseInt(part.trim(), 10);
        });
        return codes.some(isNaN) ? null : String.fromCharCode.apply(null, codes);
      }
      m = /^(atob|decodeURIComponent|unescape)\s*\(([\s\S]*)\)$/.exec(expr);
      if (m) {
        var innerValue = evalExpr(m[2], (depth || 0) + 1);
        if (innerValue === null) return null;
        try {
          return m[1] === "atob" ? atob(innerValue)
            : m[1] === "unescape" ? unescape(innerValue)
            : decodeURIComponent(innerValue);
        } catch (e) { return null; }
      }
      m = /^([\s\S]+)\.\s*(join|slice|replace|concat)\s*\(([\s\S]*)\)$/.exec(expr);
      if (m) {
        var args = m[3].trim() ? splitTop(m[3], ",") : [];
        if (m[2] === "join") {
          var arr = null;
          var baseName = m[1].trim();
          if (/^\[[\s\S]*\]$/.test(baseName)) {
            arr = splitTop(baseName.slice(1, -1), ",").map(function (part) {
              return evalExpr(part, (depth || 0) + 1);
            });
          } else if (arrayVars[baseName]) arr = arrayVars[baseName];
          var sep = args.length ? evalExpr(args[0], (depth || 0) + 1) : ",";
          if (!arr || sep === null || arr.indexOf(null) !== -1) return null;
          return arr.join(sep);
        }
        var base = evalExpr(m[1], (depth || 0) + 1);
        if (base === null) return null;
        if (m[2] === "concat") {
          var rest = args.map(function (part) {
            return evalExpr(part, (depth || 0) + 1);
          });
          return rest.indexOf(null) !== -1 ? null : base + rest.join("");
        }
        if (m[2] === "slice") {
          var nums = args.map(function (part) { return parseInt(part, 10); });
          return nums.some(isNaN) ? null : base.slice(nums[0], nums[1]);
        }
        var from = evalExpr(args[0], (depth || 0) + 1);
        var to = evalExpr(args[1], (depth || 0) + 1);
        return from === null || to === null ? null : base.split(from).join(to);
      }
      m = /^([A-Za-z_$][\w$]*)\s*\[\s*(\d+)\s*\]$/.exec(expr);
      if (m && arrayVars[m[1]]) return arrayVars[m[1]][Number(m[2])] || null;
      return null;
    }
    var assignRe = /(?:^|[;\n{}])\s*(?:var|let|const)?\s*([A-Za-z_$][\w$]*)\s*(\+?=)(?!=)\s*([^;\n]+)/g;
    var am;
    while ((am = assignRe.exec(js)) !== null) {
      var name = am[1], rhs = am[3].trim();
      if (/^\[[\s\S]*\]$/.test(rhs) && am[2] === "=") {
        var items = splitTop(rhs.slice(1, -1), ",").map(function (part) {
          return evalExpr(part);
        });
        if (items.indexOf(null) === -1) arrayVars[name] = items;
        else delete arrayVars[name];
        delete stringVars[name];
        continue;
      }
      if (/^\{[\s\S]*\}$/.test(rhs) && am[2] === "=") {
        var obj = {}, ok = true;
        splitTop(rhs.slice(1, -1), ",").forEach(function (entry) {
          var kv = splitTop(entry, ":");
          if (kv.length < 2) { ok = false; return; }
          var key = kv[0].trim().replace(/^["']|["']$/g, "");
          var value = evalExpr(kv.slice(1).join(":"));
          if (value === null) ok = false; else obj[key] = value;
        });
        if (ok) objectVars[name] = obj; else delete objectVars[name];
        delete stringVars[name];
        continue;
      }
      var value2 = evalExpr(rhs);
      if (am[2] === "+=") {
        if (value2 !== null && stringVars[name] !== undefined) {
          stringVars[name] += value2;
        } else delete stringVars[name];
      } else if (value2 !== null) stringVars[name] = value2;
      else delete stringVars[name];
    }
    var linkById = {};
    links.forEach(function (link, idx) { if (link.id) linkById[link.id] = idx; });
    var elementVars = {};
    var elemRe = /\b([A-Za-z_$][\w$]*)\s*=\s*([^;\n]+)/g;
    while ((am = elemRe.exec(js)) !== null) {
      var target = resolveReceiver(am[2], true);
      if (target) elementVars[am[1]] = target;
      else if (/^[A-Za-z_$][\w$]*$/.test(am[2].trim())
        && elementVars[am[2].trim()]) {
        elementVars[am[1]] = elementVars[am[2].trim()];
      }
    }
    function resolveReceiver(receiver, assigning) {
      var text = String(receiver || "").trim();
      var m = /getElementById\(\s*['"]([^'"]+)['"]\s*\)/.exec(text)
        || /querySelector(?:All)?\(\s*['"]#([\w-]+)['"]\s*\)/.exec(text);
      if (m) {
        return Object.prototype.hasOwnProperty.call(linkById, m[1])
          ? { kind: "link", index: linkById[m[1]] } : { kind: "other" };
      }
      if (/createElement\(\s*['"]link['"]\s*\)/i.test(text)) {
        return { kind: "created" };
      }
      if (/querySelector(?:All)?\(\s*['"][^'"]*\blink\b[^'"]*['"]\s*\)/.test(text)
        || /getElementsByTagName\(\s*['"]link['"]\s*\)/i.test(text)
        || /\bdocument\s*\.\s*links\b/.test(text)) {
        return { kind: "generic" };
      }
      var idm = /([A-Za-z_$][\w$]*)\s*$/.exec(text);
      if (!idm) return null;
      if (elementVars[idm[1]]) return elementVars[idm[1]];
      if (Object.prototype.hasOwnProperty.call(linkById, idm[1])) {
        return { kind: "link", index: linkById[idm[1]] };
      }
      return assigning ? null : { kind: "unknown" };
    }
    var hasStylesheetLink = links.some(function (link) {
      return link.rel.indexOf("stylesheet") !== -1;
    });
    var jsHref = {}, jsRelStylesheet = {}, jsMediaCond = {};
    function applyHref(target, value) {
      if (target.kind === "other") return;
      if (target.kind === "unknown") {
        if (!hasStylesheetLink && !/stylesheet/i.test(js)) return;
        if (value === null) { rules.externalUnknown = true; return; }
        judgeApplyExternalCss(value, 0, rules, state, 0);
        return;
      }
      if (target.kind === "created" || target.kind === "generic") {
        if (value === null) { rules.externalUnknown = true; return; }
        judgeApplyExternalCss(value, 0, rules, state, 0);
        return;
      }
      var link = links[target.index];
      jsHref[target.index] = value;
      var isSheet = link.rel.indexOf("stylesheet") !== -1
        || jsRelStylesheet[target.index];
      if (!isSheet) return;
      var cond = jsMediaCond[target.index] !== undefined
        ? jsMediaCond[target.index]
        : link.media ? judgeMediaCond(link.media) : 0;
      if (cond >= 2) return;
      if (value === null) { rules.externalUnknown = true; return; }
      judgeApplyExternalCss(value, cond, rules, state, 0);
    }
    function applyRel(target, value) {
      if (target.kind === "other" || target.kind === "created") return;
      if (target.kind === "generic" || target.kind === "unknown") {
        if (value !== null && /stylesheet/i.test(value)) {
          links.forEach(function (link, idx) {
            applyHref({ kind: "link", index: idx },
              jsHref[idx] !== undefined ? jsHref[idx] : link.href || "");
          });
        } else if (value === null && links.some(function (link) {
          return link.href && judgeExternalCss(link.href).kind === "unknown";
        })) rules.externalUnknown = true;
        return;
      }
      if (value !== null && /stylesheet/i.test(value)) {
        jsRelStylesheet[target.index] = true;
        var link = links[target.index];
        applyHref(target,
          jsHref[target.index] !== undefined ? jsHref[target.index] : link.href || "");
      } else if (value === null) {
        var href = jsHref[target.index] !== undefined
          ? jsHref[target.index] : links[target.index].href;
        if (href === null || (href && judgeExternalCss(href).kind === "unknown")) {
          rules.externalUnknown = true;
        }
      }
    }
    function applyMedia(target, value) {
      if (target.kind !== "link") {
        if (value === null || judgeMediaCond(value) < 2) {
          links.forEach(function (link, idx) {
            if (link.rel.indexOf("stylesheet") !== -1 && link.href
              && judgeExternalCss(link.href).kind === "unknown") {
              rules.externalUnknown = true;
            }
          });
        }
        return;
      }
      var cond = value === null ? 0 : judgeMediaCond(value);
      jsMediaCond[target.index] = cond;
      var link = links[target.index];
      if (cond < 2 && (link.rel.indexOf("stylesheet") !== -1
        || jsRelStylesheet[target.index])) {
        applyHref(target,
          jsHref[target.index] !== undefined ? jsHref[target.index] : link.href || "");
      }
    }
    function applyProp(target, prop, value) {
      if (prop === "href") applyHref(target, value);
      else if (prop === "rel") applyRel(target, value);
      else if (prop === "media") applyMedia(target, value);
      else if (prop === null && target.kind !== "other"
        && (hasStylesheetLink || target.kind !== "unknown")) {
        rules.externalUnknown = true;
      }
    }
    var ops = [];
    var propRe = /([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\([^()]*(?:\([^()]*\))?[^()]*\)|\s*\[[^\]]*\])*?)\s*(?:\.\s*(href|rel|media)\b|\[\s*([^\]]+)\])\s*(\+?=)(?!=)\s*([^;\n]+)/g;
    while ((am = propRe.exec(js)) !== null) {
      ops.push({ at: am.index, receiver: am[1], prop: am[2] || null,
        propExpr: am[3] || null, plus: am[4] === "+=", valueExpr: am[5] });
    }
    var attrRe2 = /([A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*|\s*\([^()]*(?:\([^()]*\))?[^()]*\)|\s*\[[^\]]*\])*?)\s*\.\s*(setAttribute|toggleAttribute)\s*\(([\s\S]*?)\)\s*(?:;|\n|$)/g;
    while ((am = attrRe2.exec(js)) !== null) {
      var attrArgs = splitTop(am[3], ",");
      if (attrArgs.length >= 2) {
        ops.push({ at: am.index, receiver: am[1], prop: null,
          propExpr: attrArgs[0], plus: false,
          valueExpr: attrArgs.slice(1).join(",") });
      }
    }
    var reflectRe = /Reflect\s*\.\s*set\s*\(([\s\S]*?)\)\s*(?:;|\n|$)/g;
    while ((am = reflectRe.exec(js)) !== null) {
      var reflectArgs = splitTop(am[1], ",");
      if (reflectArgs.length >= 3) {
        ops.push({ at: am.index, receiver: reflectArgs[0], prop: null,
          propExpr: reflectArgs[1], plus: false,
          valueExpr: reflectArgs.slice(2).join(",") });
      }
    }
    var assignObjRe = /Object\s*\.\s*assign\s*\(([^,]+),\s*\{([\s\S]*?)\}\s*\)/g;
    while ((am = assignObjRe.exec(js)) !== null) {
      splitTop(am[2], ",").forEach(function (entry) {
        var kv = splitTop(entry, ":");
        if (kv.length < 2) return;
        var key = kv[0].trim();
        var computed = /^\[([\s\S]*)\]$/.exec(key);
        ops.push({ at: am.index, receiver: am[1],
          prop: computed ? null : key.replace(/^["']|["']$/g, ""),
          propExpr: computed ? computed[1] : null, plus: false,
          valueExpr: kv.slice(1).join(":") });
      });
    }
    var defineRe = /Object\s*\.\s*defineProperty\s*\(([^,]+),\s*([^,]+),\s*\{[\s\S]*?\bvalue\s*:\s*([^}]+)\}/g;
    while ((am = defineRe.exec(js)) !== null) {
      ops.push({ at: am.index, receiver: am[1], prop: null,
        propExpr: am[2], plus: false, valueExpr: am[3] });
    }
    ops.sort(function (a, b) { return a.at - b.at; });
    ops.forEach(function (op) {
      var target = resolveReceiver(op.receiver, false);
      if (!target) return;
      var prop = op.prop;
      if (!prop && op.propExpr !== null) {
        var propValue = evalExpr(op.propExpr);
        prop = propValue === null ? null : propValue.toLowerCase();
      }
      var value = evalExpr(op.valueExpr);
      if (op.plus && prop === "href" && target.kind === "link") {
        var base = jsHref[target.index] !== undefined
          ? jsHref[target.index] : links[target.index].href || "";
        value = base !== null && value !== null ? base + value : null;
      } else if (op.plus) value = null;
      applyProp(target, prop, value);
    });
    var linkHtmlRe = scripts.length ? /<link\b[^>]{0,300}/gi : /$^/g;
    while ((am = linkHtmlRe.exec(js)) !== null) {
      var snippet = am[0];
      if (/fonts\.googleapis\.com/i.test(snippet)) continue;
      if (/stylesheet/i.test(snippet) || /\brel\b/i.test(snippet)
        || /stylesheet/i.test(js)) {
        if (!/href\s*=\s*["']data:/i.test(snippet)) {
          rules.externalUnknown = true;
        }
      }
    }
  }
  function judgeCssRules(src) {
    var rules = [], links = [], m;
    var state = { order: 0, groupSeq: 0 };
    var tokenRe = /<style[^>]*>([\s\S]*?)<\/style\s*>|<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
    while ((m = tokenRe.exec(src)) !== null) {
      if (m[1] !== undefined) {
        var css = judgeCssImports(m[1].replace(/\/\*[\s\S]*?\*\//g, ""),
          0, rules, state, 0);
        judgeParseCss(css, 0, 0, null, rules, state);
      } else {
        var attrs = {}, am;
        var attrRe = /([a-zA-Z][\w:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
        var attrText = m[0].slice(5, -1);
        while ((am = attrRe.exec(attrText)) !== null) {
          attrs[am[1].toLowerCase()] = am[2] !== undefined ? am[2]
            : am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : "";
        }
        var rel = (attrs.rel || "").toLowerCase().split(/\s+/);
        links.push({ id: attrs.id || "", rel: rel,
          href: attrs.href || "", media: attrs.media || "" });
        if (rel.indexOf("stylesheet") === -1) continue;
        var cond = attrs.media ? judgeMediaCond(attrs.media) : 0;
        judgeApplyExternalCss(attrs.href || "", cond, rules, state, 0);
      }
    }
    judgeJsLinkCss(src, links, rules, state);
    if (/createElement\(\s*['"]link['"]\s*\)/i.test(src)
        && /stylesheet/i.test(src)) rules.externalUnknown = true;
    if (/adoptedStyleSheets|new\s+CSSStyleSheet\s*\(/.test(src)) {
      rules.externalUnknown = true;
    }
    if (/\.(?:insertRule|replaceSync|replace)\s*\(\s*[^'"\s)]/.test(src)
        && /styleSheets|CSSStyleSheet|insertRule/.test(src)) {
      rules.externalUnknown = true;
    }
    rules.forEach(function (rule) { rule.parsed = judgeSplitSelector(rule.selector); });
    return rules;
  }
  function judgeJsCheckedState(src, rules) {
    var state = { ids: {}, typeIds: {}, generic: false, typeGeneric: false,
      dynamic: false };
    var checkedIds = {}, checkedClasses = {}, hasCheckedRule = false;
    var hasOptionChecked = false;
    rules.forEach(function (rule) {
      if (!/:checked\b/.test(rule.selector)) return;
      hasCheckedRule = true;
      if (/\boption\b[^,]*:checked/.test(rule.selector)) hasOptionChecked = true;
      (rule.selector.match(/#([\w-]+)/g) || []).forEach(function (s) {
        checkedIds[s.slice(1)] = true;
      });
      rule.parsed.compounds.forEach(function (compound) {
        if (!/:checked\b/.test(compound)) return;
        (compound.match(/\.([\w-]+)/g) || []).forEach(function (s) {
          checkedClasses[s.slice(1)] = true;
        });
      });
    });
    if (!hasCheckedRule) return state;
    var varIds = {}, m;
    var varRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))/g;
    while ((m = varRe.exec(src)) !== null) varIds[m[1]] = m[2] || m[3];
    function receiverId(receiver) {
      var gm = /getElementById\(\s*['"]([^'"]+)['"]\s*\)?/.exec(receiver)
        || /querySelector\(\s*['"]#([\w-]+)['"]\s*\)?/.exec(receiver);
      if (gm) return gm[1];
      var vm = /([A-Za-z_$][\w$]*)\s*$/.exec(receiver.trim());
      if (!vm) return null;
      return varIds[vm[1]] || (checkedIds[vm[1]] ? vm[1] : null);
    }
    function mark(receiver, kind) {
      var id = receiverId(receiver);
      if (kind === "type") {
        if (id) state.typeIds[id] = true; else state.typeGeneric = true;
      } else if (id) state.ids[id] = true;
      else state.generic = true;
    }
    var stringVars = {}, arrayVars = {}, objectVars = {};
    function splitTop(expr, sep) {
      var parts = [], cur = "", depth = 0, quote = "";
      for (var i = 0; i < expr.length; i++) {
        var ch = expr.charAt(i);
        if (quote) {
          cur += ch;
          if (ch === "\\") { cur += expr.charAt(i + 1); i += 1; }
          else if (ch === quote) quote = "";
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue; }
        if ("([{".indexOf(ch) !== -1) depth += 1;
        if (")]}".indexOf(ch) !== -1) depth -= 1;
        if (depth === 0 && ch === sep) { parts.push(cur); cur = ""; continue; }
        cur += ch;
      }
      parts.push(cur);
      return parts;
    }
    function unquote(tok) {
      tok = tok.trim();
      var q = tok.charAt(0);
      if ((q !== '"' && q !== "'" && q !== "`") || tok.length < 2
        || tok.charAt(tok.length - 1) !== q) return null;
      var body = tok.slice(1, -1), out = "";
      for (var i = 0; i < body.length; i++) {
        var ch = body.charAt(i);
        if (q === "`" && ch === "$" && body.charAt(i + 1) === "{") {
          var end = body.indexOf("}", i + 2);
          if (end === -1) return null;
          var inner = evalStringExpr(body.slice(i + 2, end));
          if (inner === null) return null;
          out += inner;
          i = end;
          continue;
        }
        if (ch === "\\" && i + 1 < body.length) {
          var n = body.charAt(i + 1);
          if (n === "x") { out += String.fromCharCode(parseInt(body.substr(i + 2, 2), 16) || 0); i += 3; }
          else if (n === "u" && body.charAt(i + 2) === "{") {
            var ue = body.indexOf("}", i + 3);
            if (ue === -1) return null;
            out += String.fromCharCode(parseInt(body.slice(i + 3, ue), 16) || 0);
            i = ue;
          } else if (n === "u") { out += String.fromCharCode(parseInt(body.substr(i + 2, 4), 16) || 0); i += 5; }
          else if (n === "n") { out += "\n"; i += 1; }
          else if (n === "t") { out += "\t"; i += 1; }
          else { out += n; i += 1; }
          continue;
        }
        out += ch;
      }
      return out;
    }
    function evalStringExpr(expr) {
      if (typeof expr !== "string") return null;
      expr = expr.trim();
      if (!expr || expr.length > 400) return null;
      if (expr.charAt(0) === "(" && expr.charAt(expr.length - 1) === ")") {
        var inner = evalStringExpr(expr.slice(1, -1));
        if (inner !== null) return inner;
      }
      var parts = splitTop(expr, "+");
      if (parts.length > 1) {
        var joined = "";
        for (var p = 0; p < parts.length; p++) {
          var pv = evalStringExpr(parts[p]);
          if (pv === null) return null;
          joined += pv;
        }
        return joined;
      }
      var lit = unquote(expr);
      if (lit !== null) return lit;
      if (/^[A-Za-z_$][\w$]*$/.test(expr)) {
        return Object.prototype.hasOwnProperty.call(stringVars, expr)
          ? stringVars[expr] : null;
      }
      var mm = /^([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*([^\]]+)\])$/.exec(expr);
      if (mm && objectVars[mm[1]]) {
        var key = mm[2] || evalStringExpr(mm[3]);
        if (key !== null && Object.prototype.hasOwnProperty.call(objectVars[mm[1]], key)) {
          return objectVars[mm[1]][key];
        }
        return null;
      }
      mm = /^([A-Za-z_$][\w$]*)\s*\[\s*(\d+)\s*\]$/.exec(expr);
      if (mm && arrayVars[mm[1]]) return arrayVars[mm[1]][Number(mm[2])] || null;
      mm = /^(\[[\s\S]*\]|[A-Za-z_$][\w$]*)\s*\.\s*join\(\s*([^)]*)\)$/.exec(expr);
      if (mm) {
        var arr = null;
        if (mm[1].charAt(0) === "[") {
          arr = splitTop(mm[1].slice(1, -1), ",").map(evalStringExpr);
        } else arr = arrayVars[mm[1]] || null;
        var sep = mm[2].trim() ? evalStringExpr(mm[2]) : ",";
        if (!arr || sep === null || arr.indexOf(null) !== -1) return null;
        return arr.join(sep);
      }
      mm = /^String\.fromCharCode\(([\d\s,]+)\)$/.exec(expr);
      if (mm) {
        return mm[1].split(",").map(function (n) {
          return String.fromCharCode(Number(n));
        }).join("");
      }
      mm = /^(?:atob|decodeURIComponent|unescape|String)\(([\s\S]+)\)$/.exec(expr);
      if (mm) {
        var arg = evalStringExpr(mm[1]);
        if (arg === null) return null;
        try {
          if (expr.indexOf("atob") === 0) return atob(arg);
          if (expr.indexOf("decodeURIComponent") === 0) return decodeURIComponent(arg);
          if (expr.indexOf("unescape") === 0) return unescape(arg);
          return arg;
        } catch (e) { return null; }
      }
      mm = /^([\s\S]+)\.\s*(slice|substring|substr)\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?\)$/.exec(expr);
      if (mm) {
        var base = evalStringExpr(mm[1]);
        if (base === null) return null;
        var a1 = Number(mm[3]), a2 = mm[4] === undefined ? undefined : Number(mm[4]);
        return base[mm[2]](a1, a2);
      }
      mm = /^([\s\S]+)\.\s*replace\(\s*([^,]+),\s*([^)]+)\)$/.exec(expr);
      if (mm) {
        var rb = evalStringExpr(mm[1]), rf = evalStringExpr(mm[2]), rt = evalStringExpr(mm[3]);
        if (rb === null || rf === null || rt === null) return null;
        return rb.replace(rf, rt);
      }
      mm = /^([\s\S]+)\.\s*(toLowerCase|toUpperCase|trim)\(\)$/.exec(expr);
      if (mm) {
        var tb = evalStringExpr(mm[1]);
        return tb === null ? null : tb[mm[2]]();
      }
      mm = /^([\s\S]+)\.\s*concat\(([\s\S]+)\)$/.exec(expr);
      if (mm) {
        var cb = evalStringExpr(mm[1]);
        if (cb === null) return null;
        var cargs = splitTop(mm[2], ",");
        for (var c = 0; c < cargs.length; c++) {
          var cv = evalStringExpr(cargs[c]);
          if (cv === null) return null;
          cb += cv;
        }
        return cb;
      }
      return null;
    }
    var assignScan = /\b([A-Za-z_$][\w$]*)\s*(\+?=)(?![=>])\s*([^;\n<]+)/g;
    while ((m = assignScan.exec(src)) !== null) {
      var rhs = m[3].trim();
      if (m[2] === "+=") {
        var add = evalStringExpr(rhs);
        if (add !== null && stringVars[m[1]] !== undefined) stringVars[m[1]] += add;
        else delete stringVars[m[1]];
        continue;
      }
      if (rhs.charAt(0) === "[" && rhs.charAt(rhs.length - 1) === "]") {
        var items = splitTop(rhs.slice(1, -1), ",").map(evalStringExpr);
        if (items.indexOf(null) === -1) arrayVars[m[1]] = items;
        else delete arrayVars[m[1]];
      }
      if (rhs.charAt(0) === "{" && rhs.charAt(rhs.length - 1) === "}") {
        var obj = {}, okObj = true;
        splitTop(rhs.slice(1, -1), ",").forEach(function (pair) {
          var kv = splitTop(pair, ":");
          if (kv.length !== 2) { okObj = false; return; }
          var kk = kv[0].trim().replace(/^['"]|['"]$/g, "");
          var vv = evalStringExpr(kv[1]);
          if (vv === null) { okObj = false; return; }
          obj[kk] = vv;
        });
        if (okObj) objectVars[m[1]] = obj; else delete objectVars[m[1]];
      }
      var sval = evalStringExpr(rhs);
      if (sval !== null) stringVars[m[1]] = sval;
      else delete stringVars[m[1]];
      if (/^[A-Za-z_$][\w$]*$/.test(rhs) && varIds[rhs]) varIds[m[1]] = varIds[rhs];
      else if (/^[A-Za-z_$][\w$]*$/.test(rhs) && checkedIds[rhs]) varIds[m[1]] = rhs;
    }
    var destrRe = /\[\s*([A-Za-z_$][\w$]*)\s*\]\s*=\s*\[\s*([A-Za-z_$][\w$]*)\s*\]/g;
    while ((m = destrRe.exec(src)) !== null) {
      if (varIds[m[2]]) varIds[m[1]] = varIds[m[2]];
      else if (checkedIds[m[2]]) varIds[m[1]] = m[2];
    }
    function sensitiveProp(prop) {
      return prop === "checked" || prop === "defaultChecked"
        || prop === "selected" || prop === "disabled" || prop === "type"
        || prop === "selectedIndex";
    }
    function markProp(receiver, prop, method) {
      if (!sensitiveProp(prop)) return;
      if (prop === "selectedIndex") {
        if (hasOptionChecked) state.generic = true;
        return;
      }
      if (prop === "disabled" && method === "setAttribute") return;
      mark(receiver, prop === "type" ? "type" : "checked");
    }
    var manipRe = /([^\n;{}]{0,120}?)\s*(?:\.\s*(checked|defaultChecked|selected|disabled|type|selectedIndex)\s*=(?!=)|\[\s*['"](checked|defaultChecked|selected|disabled|type)['"]\s*\]\s*=(?!=)|\.\s*(setAttribute|removeAttribute|toggleAttribute)\(\s*['"](checked|selected|disabled|type)['"])/g;
    while ((m = manipRe.exec(src)) !== null) {
      var prop = m[2] || m[3] || m[5];
      var rest = src.slice(m.index + m[0].length, m.index + m[0].length + 48);
      if (prop === "selectedIndex") {
        if (hasOptionChecked) state.generic = true;
        continue;
      }
      if (prop === "type") {
        var typeVal = /^\s*(?:,\s*)?['"]([\w-]+)['"]/.exec(rest);
        if (!typeVal || typeVal[1] === "checkbox" || typeVal[1] === "radio") {
          mark(m[1], "type");
        }
        continue;
      }
      if (prop === "disabled") {
        if (m[4] === "setAttribute") continue;
        if (!m[4] && /^\s*true\b/.test(rest)) continue;
        mark(m[1], "checked");
        continue;
      }
      mark(m[1], "checked");
    }
    var assignRe = /Object\.assign\s*\(([^,]{0,80}),\s*\{[^}]{0,160}\b(checked|selected|disabled|type)\s*:/g;
    while ((m = assignRe.exec(src)) !== null) {
      mark(m[1], m[2] === "type" ? "type" : "checked");
    }
    var reflectRe = /(?:Reflect\.set|Object\.defineProperty)\s*\(([^,]{0,80}),\s*['"](checked|selected|disabled|type)['"]/g;
    while ((m = reflectRe.exec(src)) !== null) {
      mark(m[1], m[2] === "type" ? "type" : "checked");
    }
    var computedRe = /([^\n;{}]{0,120}?)\[\s*([^\]]{1,120})\]\s*=(?![=>])/g;
    while ((m = computedRe.exec(src)) !== null) {
      var cprop = evalStringExpr(m[2]);
      if (cprop !== null) markProp(m[1], cprop, null);
      else if (receiverId(m[1]) && checkedIds[receiverId(m[1])]) {
        state.ids[receiverId(m[1])] = true;
      }
    }
    var attrExprRe = /([^\n;{}]{0,120}?)\.\s*(setAttribute|removeAttribute|toggleAttribute)\(\s*([^,)]{1,120})/g;
    while ((m = attrExprRe.exec(src)) !== null) {
      var aprop = evalStringExpr(m[3]);
      if (aprop !== null) markProp(m[1], aprop, m[2]);
      else if (receiverId(m[1]) && checkedIds[receiverId(m[1])]) {
        state.ids[receiverId(m[1])] = true;
      }
    }
    var reflectExprRe = /(?:Reflect\.set|Object\.defineProperty)\s*\(([^,]{0,80}),\s*([^,)]{1,120})/g;
    while ((m = reflectExprRe.exec(src)) !== null) {
      var rprop = evalStringExpr(m[2]);
      if (rprop !== null) markProp(m[1], rprop, null);
    }
    var assignComputedRe = /Object\.assign\s*\(([^,]{0,80}),\s*\{\s*\[\s*([^\]]{1,120})\]\s*:/g;
    while ((m = assignComputedRe.exec(src)) !== null) {
      var asprop = evalStringExpr(m[2]);
      if (asprop !== null) markProp(m[1], asprop, null);
    }
    if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(src)
      && /['"`][^'"`]{0,200}\b(?:checked|selected|disabled)\b/.test(src)) {
      state.generic = true;
    }
    var fnDefs = [];
    var fnRe = /(?:function\s+([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:function\s*)?)\s*\(([^)]*)\)\s*(?:=>\s*)?\{/g;
    while ((m = fnRe.exec(src)) !== null) {
      var fname = m[1] || m[2];
      var params = m[3].split(",").map(function (s) {
        return s.trim().split("=")[0].trim();
      }).filter(Boolean);
      var depth = 1, pos = fnRe.lastIndex;
      while (pos < src.length && depth > 0) {
        if (src.charAt(pos) === "{") depth += 1;
        if (src.charAt(pos) === "}") depth -= 1;
        pos += 1;
      }
      fnDefs.push({ name: fname, params: params,
        body: src.slice(fnRe.lastIndex, pos - 1) });
    }
    fnDefs.forEach(function (fn) {
      var uses = [];
      fn.params.forEach(function (param, pi) {
        var esc = param.replace(/\$/g, "\\$");
        var directRe = new RegExp("\\b" + esc
          + "\\s*\\.\\s*(checked|defaultChecked|selected|disabled|type)\\s*=(?!=)");
        var dm = directRe.exec(fn.body);
        if (dm) uses.push({ elemParam: pi, propParam: -1, prop: dm[1] });
        var attrParamRe = new RegExp("([A-Za-z_$][\\w$]*)\\s*\\.\\s*"
          + "(?:setAttribute|removeAttribute|toggleAttribute)\\(\\s*" + esc + "\\b");
        var am = attrParamRe.exec(fn.body);
        if (am) {
          var elemIdx = fn.params.indexOf(am[1]);
          uses.push({ elemParam: elemIdx, propParam: pi, prop: null });
        }
        var compParamRe = new RegExp("([A-Za-z_$][\\w$]*)\\s*\\[\\s*" + esc + "\\s*\\]\\s*=(?!=)");
        var cm = compParamRe.exec(fn.body);
        if (cm) {
          uses.push({ elemParam: fn.params.indexOf(cm[1]), propParam: pi, prop: null });
        }
        var reflectParamRe = new RegExp("(?:Reflect\\.set|Object\\.defineProperty)"
          + "\\s*\\(\\s*([A-Za-z_$][\\w$]*)\\s*,\\s*" + esc + "\\b");
        var rm = reflectParamRe.exec(fn.body);
        if (rm) {
          uses.push({ elemParam: fn.params.indexOf(rm[1]), propParam: pi, prop: null });
        }
      });
      if (!uses.length) return;
      var callRe = new RegExp("\\b" + fn.name.replace(/\$/g, "\\$")
        + "\\s*\\(([^()]{0,200})\\)", "g");
      var call;
      while ((call = callRe.exec(src)) !== null) {
        if (/function\s*$/.test(src.slice(Math.max(0, call.index - 12), call.index))) continue;
        var args = splitTop(call[1], ",");
        uses.forEach(function (use) {
          var prop = use.prop;
          if (use.propParam >= 0) {
            prop = args[use.propParam] !== undefined
              ? evalStringExpr(args[use.propParam]) : null;
            if (prop === null) {
              if (args[use.propParam] !== undefined
                && /^[A-Za-z_$][\w$]*$/.test(args[use.propParam].trim())) {
                state.generic = true;
              }
              return;
            }
          }
          if (!sensitiveProp(prop)) return;
          var elemArg = use.elemParam >= 0 ? args[use.elemParam] : undefined;
          if (elemArg !== undefined) markProp(elemArg, prop, null);
          else state.generic = true;
        });
      }
    });
    if (/dispatchEvent\s*\([^)]{0,80}['"]click['"]/.test(src)) {
      state.generic = true;
    }
    if (/createElement\(\s*['"]input['"]\s*\)/.test(src)
      || /\b(?:cloneNode|importNode)\s*\(/.test(src) || /\bnew Option\s*\(/.test(src)
      || /(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)[\s\S]{0,400}?(?:type\s*=\s*\\?['"]?(?:checkbox|radio)\b|<option\b)/i.test(src)) {
      state.dynamic = true;
    }
    var moveRe = /\.\s*(?:appendChild|insertBefore|append|prepend|before|after|replaceWith|insertAdjacentElement|cloneNode)\s*\(([^)]{0,160})\)/g;
    while ((m = moveRe.exec(src)) !== null) {
      var argId = receiverId(m[1].replace(/[\s\S]*?([A-Za-z_$][\w$]*)\s*$/, "$1"));
      var directId = receiverId(m[1]);
      if ((argId && checkedIds[argId]) || (directId && checkedIds[directId])) {
        state.dynamic = true;
      }
    }
    var idSetRe = /(?:\.\s*id\s*=\s*|\.\s*setAttribute\(\s*['"]id['"]\s*,\s*)['"]([\w-]+)['"]/g;
    while ((m = idSetRe.exec(src)) !== null) {
      if (checkedIds[m[1]]) state.dynamic = true;
    }
    var classAddRe = /classList\s*\.\s*(?:add|toggle)\(\s*['"]([\w-]+)['"]/g;
    while ((m = classAddRe.exec(src)) !== null) {
      if (checkedClasses[m[1]]) state.dynamic = true;
    }
    return state;
  }
  function judgeCheckable(el, jsChecked) {
    if (el.tag === "option") return true;
    if (el.tag !== "input") return false;
    var type = (el.attrs.type || "").toLowerCase();
    if (type === "checkbox" || type === "radio") return true;
    return !!(jsChecked && (jsChecked.typeGeneric
      || (el.id && jsChecked.typeIds[el.id])));
  }
  function judgeCheckedReachable(el, wantChecked, jsChecked) {
    if (!judgeCheckable(el, jsChecked)) return false;
    if (jsChecked && (jsChecked.generic || (el.id && jsChecked.ids[el.id]))) {
      return true;
    }
    var fixed = Object.prototype.hasOwnProperty.call(el.attrs, "disabled");
    if (!fixed) return true;
    var isChecked = Object.prototype.hasOwnProperty.call(el.attrs, "checked")
      || Object.prototype.hasOwnProperty.call(el.attrs, "selected");
    return isChecked === wantChecked;
  }
  function judgeMatchCompound(compound, el, docCheckable, jsChecked) {
    var rest = "", i = 0;
    while (i < compound.length) {
      if (compound.charAt(i) === ":") {
        var pm = /^::?[a-zA-Z-]+/.exec(compound.slice(i));
        if (pm) {
          var name = pm[0].replace(/^::?/, "").toLowerCase();
          i += pm[0].length;
          var arg = null;
          if (compound.charAt(i) === "(") {
            var depth = 0, start = i;
            while (i < compound.length) {
              if (compound.charAt(i) === "(") depth += 1;
              if (compound.charAt(i) === ")") depth -= 1;
              i += 1;
              if (depth === 0) break;
            }
            arg = compound.slice(start + 1, i - 1);
          }
          if (name === "checked") {
            if (!judgeCheckedReachable(el, true, jsChecked)) return false;
          } else if (name === "not" && arg !== null && /:checked\b/.test(arg)) {
            if (!judgeCheckedReachable(el, false, jsChecked)) return false;
          } else if (name === "has" && arg !== null && /:checked\b/.test(arg)) {
            if (!docCheckable) return false;
          } else if ((name === "is" || name === "where") && arg !== null
            && /:checked\b/.test(arg)
            && !/:(hover|focus|active|visited|link|target|disabled|enabled)\b/.test(arg)) {
            if (!judgeCheckedReachable(el, true, jsChecked)) return false;
          }
          continue;
        }
      }
      rest += compound.charAt(i);
      i += 1;
    }
    var tagM = /^([a-zA-Z][\w-]*|\*)/.exec(rest);
    if (tagM && tagM[1] !== "*" && tagM[1].toLowerCase() !== el.tag) return false;
    var idM = /#([\w-]+)/.exec(rest);
    if (idM && idM[1] !== el.id) return false;
    var classMs = rest.match(/\.([\w-]+)/g) || [];
    for (var k = 0; k < classMs.length; k++) {
      if (el.classes.indexOf(classMs[k].slice(1)) === -1) return false;
    }
    var attrMs = rest.match(/\[([\w-]+)(?:\s*[*^$|~]?=\s*["']?([^"'\]]*)["']?)?\]/g) || [];
    for (var a = 0; a < attrMs.length; a++) {
      var am = /\[([\w-]+)(?:\s*[*^$|~]?=\s*["']?([^"'\]]*)["']?)?\]/.exec(attrMs[a]);
      var attrName = am[1].toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(el.attrs, attrName)) return false;
      if (am[2] !== undefined && el.attrs[attrName] !== am[2]) return false;
    }
    return true;
  }
  function judgeSplitSelector(selector) {
    var compounds = [], combinators = [], cur = "", depth = 0, quote = "";
    function pushCur() {
      if (cur.trim()) compounds.push(cur.trim());
      cur = "";
    }
    for (var i = 0; i < selector.length; i++) {
      var ch = selector.charAt(i);
      if (quote) { cur += ch; if (ch === quote) quote = ""; continue; }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === "(" || ch === "[") depth += 1;
      if (ch === ")" || ch === "]") depth -= 1;
      if (depth === 0 && (ch === ">" || ch === "+" || ch === "~")) {
        pushCur();
        combinators.push(ch);
        continue;
      }
      if (depth === 0 && /\s/.test(ch)) {
        var had = cur.trim().length > 0;
        pushCur();
        var rest = selector.slice(i).replace(/^\s+/, "");
        if (had && rest && ">+~".indexOf(rest.charAt(0)) === -1
          && compounds.length === combinators.length + 1) {
          combinators.push(" ");
        }
        continue;
      }
      cur += ch;
    }
    pushCur();
    return { compounds: compounds, combinators: combinators };
  }
  function judgeMatchSelector(rule, ctx, docCheckable, jsChecked) {
    var parsed = rule.parsed || judgeSplitSelector(rule.selector);
    var compounds = parsed.compounds, combinators = parsed.combinators;
    if (!compounds.length || combinators.length !== compounds.length - 1) return false;
    function matchFrom(idx, node) {
      if (!judgeMatchCompound(compounds[idx], node.el, docCheckable, jsChecked)) return false;
      if (idx === 0) return true;
      var comb = combinators[idx - 1];
      var a, sib;
      if (comb === ">") {
        if (!node.ancestors.length) return false;
        a = node.ancestors[node.ancestors.length - 1];
        return matchFrom(idx - 1, { el: a.el,
          ancestors: node.ancestors.slice(0, -1), prevSiblings: a.prevSiblings });
      }
      if (comb === " ") {
        for (var k = node.ancestors.length - 1; k >= 0; k--) {
          a = node.ancestors[k];
          if (matchFrom(idx - 1, { el: a.el,
            ancestors: node.ancestors.slice(0, k), prevSiblings: a.prevSiblings })) {
            return true;
          }
        }
        return false;
      }
      var prevCount = node.prevCount === undefined
        ? node.prevSiblings.length : node.prevCount;
      if (comb === "+") {
        if (!prevCount) return false;
        sib = node.prevSiblings[prevCount - 1];
        return matchFrom(idx - 1, { el: sib, ancestors: node.ancestors,
          prevSiblings: node.prevSiblings, prevCount: prevCount - 1 });
      }
      for (var s = prevCount - 1; s >= 0; s--) {
        sib = node.prevSiblings[s];
        if (matchFrom(idx - 1, { el: sib, ancestors: node.ancestors,
          prevSiblings: node.prevSiblings, prevCount: s })) return true;
      }
      return false;
    }
    return matchFrom(compounds.length - 1, ctx);
  }
  function judgeDeclHidden(decls, customs) {
    if (!customs) customs = judgeMergeCustoms({}, decls);
    function vals(prop) { return judgeResolvedValues(decls, prop, customs); }
    function unknown(prop) {
      return !!decls[prop] && vals(prop).some(function (v) {
        return v === JUDGE_UNKNOWN_VALUE || (v !== null && /\battr\(/.test(v));
      });
    }
    function any(prop, test) {
      return vals(prop).some(function (v) { return v !== null && test(v); });
    }
    if (any("display", function (v) { return v === "none"; })) return true;
    if (any("visibility", function (v) {
      return v === "hidden" || v === "collapse";
    })) return true;
    if (any("opacity", function (v) { return parseFloat(v) === 0; })) return true;
    if (any("font-size", function (v) {
      return /^0(px|em|rem|%|pt)?$/.test(v);
    })) return true;
    if (any("font", function (v) {
      return /(^|\s)0(px|em|rem|%|pt)?(\s|\/|$)/.test(v);
    })) return true;
    if (any("color", function (v) {
      return v === "transparent"
        || /^rgba\([^)]*,\s*0(\.0+)?%?\s*\)$/.test(v)
        || /\b(?:rgb|rgba|hsl|hsla)\([^)]*\/\s*0(\.0+)?%?\s*\)$/.test(v);
    })) return true;
    var zeroOrUnknown = function (prop) {
      return vals(prop).some(function (v) {
        return v === JUDGE_UNKNOWN_VALUE || (v !== null && /^0(px|%)?$/.test(v));
      });
    };
    if (decls.width && decls.height
      && zeroOrUnknown("width") && zeroOrUnknown("height")) return true;
    var positioned = vals("position").some(function (v) {
      return v === JUDGE_UNKNOWN_VALUE
        || ["absolute", "fixed", "relative", "sticky"].indexOf(v) !== -1;
    });
    var offscreen = ["left", "top", "text-indent"].some(function (prop) {
      return !!decls[prop] && vals(prop).some(function (v) {
        return v === JUDGE_UNKNOWN_VALUE || (v !== null && parseFloat(v) <= -999);
      });
    });
    if (decls.position && positioned && offscreen) return true;
    if (any("transform", function (v) {
      return /scale[xy]?\(\s*0\s*\)/.test(v);
    })) return true;
    if (any("scale", function (v) { return parseFloat(v) === 0; })) return true;
    if (any("clip-path", function (v) { return /inset\(\s*100%/.test(v); })) {
      return true;
    }
    if (any("content-visibility", function (v) { return v === "hidden"; })) {
      return true;
    }
    var heightZero = ["height", "max-height"].some(function (prop) {
      return !!decls[prop] && zeroOrUnknown(prop);
    });
    var overflowHidden = !!decls.overflow && vals("overflow").some(function (v) {
      return v === JUDGE_UNKNOWN_VALUE || v === "hidden";
    });
    if (heightZero && overflowHidden) return true;
    return ["display", "visibility", "content-visibility", "opacity",
      "font-size", "font", "color", "transform", "scale", "clip-path"]
      .some(unknown);
  }
  function judgeStripHidden(src) {
    var rules = judgeCssRules(src);
    var propertyDefaults = judgePropertyDefaults(src);
    var jsCustoms = judgeJsCustomProps(src);
    var globalCustoms = judgeGlobalCustoms(src, rules, propertyDefaults);
    judgeAddCustomMap(globalCustoms, jsCustoms.global);
    var hiddenClassNames = {};
    rules.forEach(function (rule) {
      var ruleCustoms = judgeMergeCustoms(globalCustoms, rule.decls);
      if (judgeDeclHidden(rule.decls, ruleCustoms)
        || judgeDeclsUnknown(rule.decls, ruleCustoms)) {
        (rule.selector.match(/\.([\w-]+)/g) || []).forEach(function (c) {
          hiddenClassNames[c.slice(1)] = true;
        });
      }
    });
    var jsChecked = judgeJsCheckedState(src, rules);
    var jsUnknownStyle = judgeJsUnknownStyle(src);
    var jsUnknownAttr = judgeJsUnknownAttr(src, hiddenClassNames);
    var dynamicTargets = [];
    if (jsChecked.dynamic) {
      rules.forEach(function (rule) {
        if (rule.cond === 2 || !/:checked\b/.test(rule.selector)
          || !judgeDeclHidden(rule.decls,
            judgeMergeCustoms(globalCustoms, rule.decls))) return;
        var compounds = rule.parsed.compounds;
        dynamicTargets.push({ compound: compounds[compounds.length - 1],
          decls: rule.decls });
      });
    }
    var jsHiddenIds = {}, jsShownIds = {}, jsHiddenClasses = {};
    var jsHiddenTags = {}, jsGenericHide = false, jsDetailsClosed = false;
    var m;
    var targetRe = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*\.\s*(?:style\s*\.\s*(display|visibility|opacity)\s*=\s*['"]([^'"]*)['"]|hidden\s*=\s*(true|false)|classList\s*\.\s*(add|remove|toggle)\(\s*['"]([^'"]+)['"]|setAttribute\(\s*['"]hidden['"]|removeAttribute\(\s*['"]hidden['"])/g;
    while ((m = targetRe.exec(src)) !== null) {
      var id = m[1] || m[2] || m[3];
      if (!id || id === "document" || id === "window") continue;
      if (m[4]) {
        var isHide = (m[4] === "display" && m[5] === "none")
          || (m[4] === "visibility" && m[5] === "hidden")
          || (m[4] === "opacity" && parseFloat(m[5]) === 0);
        if (isHide) jsHiddenIds[id] = true; else jsShownIds[id] = true;
      } else if (m[6]) {
        if (m[6] === "true") jsHiddenIds[id] = true; else jsShownIds[id] = true;
      } else if (m[7]) {
        if (m[7] === "add" && hiddenClassNames[m[8]]) jsHiddenIds[id] = true;
        if (m[7] === "remove" && hiddenClassNames[m[8]]) jsShownIds[id] = true;
        if (m[7] === "toggle") jsShownIds[id] = true;
      } else if (m[0].indexOf("setAttribute") !== -1) {
        jsHiddenIds[id] = true;
      } else {
        jsShownIds[id] = true;
      }
    }
    var classHideRe = /(?:getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\)|querySelectorAll\(\s*['"]\.([\w-]+)['"]\s*\))[\s\S]{0,240}?style\s*\.\s*display\s*=\s*['"]none['"]/g;
    while ((m = classHideRe.exec(src)) !== null) {
      jsHiddenClasses[m[1] || m[2]] = true;
    }
    var bulkRe = /(?:querySelectorAll|getElementsByClassName|getElementsByTagName)\(\s*['"]([^'"]+)['"]\s*\)[\s\S]{0,400}?(?:\.hidden\s*=\s*true|style\s*\.\s*(?:display\s*=\s*['"]none['"]|visibility\s*=\s*['"]hidden['"]|opacity\s*=\s*['"]?0)|classList\s*\.\s*(?:add|toggle)\(\s*(?:['"]([\w-]+)['"]|[^)'"])|setAttribute\(\s*['"]hidden['"]|\[\s*[^\]]+\]\s*=)/g;
    while ((m = bulkRe.exec(src)) !== null) {
      var sel = m[1].trim();
      if (m[2] && !hiddenClassNames[m[2]]) continue;
      if (/^\.[\w-]+$/.test(sel)) jsHiddenClasses[sel.slice(1)] = true;
      else if (/^[a-zA-Z][\w-]*$/.test(sel)) jsHiddenTags[sel.toLowerCase()] = true;
      else jsGenericHide = true;
    }
    var bulkVarRe = /\b([A-Za-z_$][\w$]*)\s*=\s*(?:document\s*\.\s*)?(?:querySelectorAll|getElementsByClassName|getElementsByTagName)\(\s*['"]([^'"]+)['"]\s*\)/g;
    var bulkVars = {};
    while ((m = bulkVarRe.exec(src)) !== null) bulkVars[m[1]] = m[2].trim();
    Object.keys(bulkVars).forEach(function (v) {
      var useRe = new RegExp("\\b" + v + "\\b[\\s\\S]{0,400}?(?:\\.hidden\\s*=\\s*true|style\\s*\\.\\s*display\\s*=\\s*['\"]none['\"]|classList\\s*\\.\\s*(?:add|toggle)\\(\\s*(?:['\"]([\\w-]+)['\"]|[^)'\"])|setAttribute\\(\\s*['\"]hidden['\"]|\\[\\s*[^\\]]+\\]\\s*=)");
      var um = useRe.exec(src);
      if (!um || (um[1] && !hiddenClassNames[um[1]])) return;
      var sel2 = bulkVars[v];
      if (/^\.[\w-]+$/.test(sel2)) jsHiddenClasses[sel2.slice(1)] = true;
      else if (/^[a-zA-Z][\w-]*$/.test(sel2)) jsHiddenTags[sel2.toLowerCase()] = true;
      else jsGenericHide = true;
    });
    var runtimeClassRe = /(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|\b([A-Za-z_$][\w$]*))\s*(?:\?\.)?\s*\.\s*classList\s*\.\s*(?:add|toggle)\(\s*(?![\'"])/g;
    while ((m = runtimeClassRe.exec(src)) !== null) {
      var rid = m[1] || m[2] || m[3];
      if (rid && rid !== "document" && rid !== "window") jsHiddenIds[rid] = true;
    }
    if (/classList\s*\.\s*(?:add|toggle)\(\s*(?![\'"])/.test(src)
      && !Object.keys(jsHiddenIds).length) jsGenericHide = true;
    var proxyRe = /new\s+Proxy\(\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|([A-Za-z_$][\w$]*))[\s\S]{0,200}?\)\s*(?:\.\s*hidden\s*=\s*true|\.\s*style\s*\.\s*display\s*=\s*['"]none['"]|\[\s*[^\]]+\]\s*=)/g;
    while ((m = proxyRe.exec(src)) !== null) {
      var pid = m[1] || m[2] || m[3];
      if (pid) jsHiddenIds[pid] = true;
    }
    var withRe = /\bwith\s*\(\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\)|([A-Za-z_$][\w$]*))\s*\)\s*\{[\s\S]{0,300}?(?:\bhidden\s*=\s*true|style\s*\.\s*display\s*=\s*['"]none['"])/g;
    while ((m = withRe.exec(src)) !== null) {
      var wid = m[1] || m[2] || m[3];
      if (wid) jsHiddenIds[wid] = true;
    }
    var destRe = /\{\s*style\s*(?::\s*([A-Za-z_$][\w$]*))?\s*\}\s*=\s*(?:document\s*\.\s*)?(?:getElementById\(\s*['"]([^'"]+)['"]\s*\)|querySelector\(\s*['"]#([\w-]+)['"]\s*\))/g;
    while ((m = destRe.exec(src)) !== null) {
      var sv = m[1] || "style", did = m[2] || m[3];
      var useStyleRe = new RegExp("\\b" + sv + "\\s*\\.\\s*(?:display\\s*=\\s*['\"]none['\"]|visibility\\s*=\\s*['\"]hidden['\"]|opacity\\s*=\\s*['\"]?0|setProperty\\(\\s*['\"](?:display|visibility)['\"]\\s*,\\s*['\"](?:none|hidden)['\"])");
      if (useStyleRe.test(src)) jsHiddenIds[did] = true;
    }
    if (/removeAttribute\(\s*['"]open['"]\s*\)|\.open\s*=\s*false/.test(src)) {
      jsDetailsClosed = true;
    }
    var voidTags = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1,
      input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };
    var tagRe = /<\/?[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>/g;
    var docCheckable = /<input\b[^>]*\btype\s*=\s*["']?(checkbox|radio)\b/i.test(src)
      || /<option\b/i.test(src) || jsChecked.dynamic || jsChecked.generic
      || jsChecked.typeGeneric || Object.keys(jsChecked.typeIds).length > 0;
    var out = "", last = 0, stack = [], rootChildren = [];
    function skipping() {
      return stack.length > 0 && stack[stack.length - 1].skip;
    }
    while ((m = tagRe.exec(src)) !== null) {
      if (!skipping()) out += src.slice(last, m.index);
      last = m.index + m[0].length;
      var raw = m[0];
      var nameM = /^<\/?\s*([a-zA-Z][\w-]*)/.exec(raw);
      var tag = nameM[1].toLowerCase();
      var afterName = raw.charAt(nameM[0].length);
      if (raw.charAt(1) !== "/" && afterName && !/[\s/>]/.test(afterName)) {
        if (!skipping()) out += raw;
        continue;
      }
      if (raw.charAt(1) === "/") {
        var foundAt = -1;
        for (var s = stack.length - 1; s >= 0; s--) {
          if (stack[s].tag === tag) { foundAt = s; break; }
        }
        var wasSkipping = skipping();
        if (foundAt >= 0) stack.length = foundAt;
        if (!wasSkipping && !skipping()) out += raw;
        continue;
      }
      var attrs = {};
      var attrRe = /([a-zA-Z][\w-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
      var attrText = raw.slice(nameM[0].length, -1), am;
      while ((am = attrRe.exec(attrText)) !== null) {
        attrs[am[1].toLowerCase()] = am[2] !== undefined ? am[2]
          : am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : "";
      }
      var el = { tag: tag, id: attrs.id || "",
        classes: (attrs["class"] || "").split(/\s+/).filter(Boolean), attrs: attrs };
      var parent = stack[stack.length - 1];
      var prevSiblings = parent ? parent.childrenEls.slice() : rootChildren.slice();
      if (parent) parent.childrenEls.push(el); else rootChildren.push(el);
      var hidden = false;
      if (tag === "template" || tag === "noscript") hidden = true;
      if ((tag === "script" || tag === "style") && attrs.type
        && judgeAttrEnumBad(tag, "type", attrs.type)) hidden = true;
      if (rules.externalUnknown && tag !== "script" && tag !== "style" && tag !== "link") hidden = true;
      if (tag === "input" && (attrs.type || "").toLowerCase() === "hidden") hidden = true;
      if (parent && parent.suppressChildren && tag !== "summary"
        && !parent.inSummary) hidden = true;
      if (jsUnknownStyle.generic && tag !== "script" && tag !== "style"
        && tag !== "link") hidden = true;
      if (el.id && jsUnknownStyle.ids[el.id] && tag !== "script"
        && tag !== "style") hidden = true;
      if (jsUnknownAttr.generic && tag !== "script" && tag !== "style"
        && tag !== "link") hidden = true;
      if (el.id && jsUnknownAttr.ids[el.id] && tag !== "script"
        && tag !== "style") hidden = true;
      if (el.classes.some(function (c) { return jsUnknownAttr.classes[c]; })
        && tag !== "script" && tag !== "style") hidden = true;
      var inheritedCustoms = parent && parent.customs
        ? judgeCloneCustoms(parent.customs) : judgeCloneCustoms(globalCustoms);
      Object.keys(propertyDefaults.nonInherit).forEach(function (name) {
        if (propertyDefaults.defaults[name]) {
          inheritedCustoms[name] = propertyDefaults.defaults[name].slice();
        } else {
          delete inheritedCustoms[name];
        }
      });
      var frameCustoms = inheritedCustoms;
      if (!hidden && tag !== "script" && tag !== "style") {
        var decls = {};
        var matched = rules.filter(function (rule) {
          return judgeMatchSelector(rule,
            { el: el, ancestors: stack, prevSiblings: prevSiblings },
            docCheckable, jsChecked);
        }).sort(function (a, b) {
          return a.spec - b.spec || a.order - b.order;
        });
        matched.filter(function (rule) { return !rule.cond; })
          .forEach(function (rule) {
            Object.keys(rule.decls).forEach(function (prop) {
              decls[prop] = rule.decls[prop];
            });
          });
        var inlineProps = {};
        if (attrs.style) {
          var inline = judgeParseDecls(attrs.style);
          Object.keys(inline).forEach(function (prop) {
            inlineProps[prop] = true;
            if (!(decls[prop] && decls[prop].important && !inline[prop].important)) {
              decls[prop] = inline[prop];
            }
          });
        }
        var customs = judgeMergeCustoms(inheritedCustoms, decls);
        matched.filter(function (rule) { return rule.cond === 1; })
          .forEach(function (rule) {
            customs = judgeMergeCustoms(customs, rule.decls, true);
          });
        if (el.id && jsCustoms.ids[el.id]) {
          judgeAddCustomMap(customs, jsCustoms.ids[el.id]);
        }
        el.classes.forEach(function (c) {
          if (jsCustoms.classes[c]) judgeAddCustomMap(customs, jsCustoms.classes[c]);
        });
        judgeAddCustomMap(customs, jsCustoms.generic);
        frameCustoms = customs;
        if (judgeDeclHidden(decls, customs)
          || judgeDeclsUnknown(decls, customs)) hidden = true;
        if (!hidden) {
          var condGroups = {};
          matched.filter(function (rule) { return rule.cond === 1; })
            .forEach(function (rule) {
              (condGroups[rule.group] = condGroups[rule.group] || []).push(rule);
            });
          Object.keys(condGroups).forEach(function (groupKey) {
            if (hidden) return;
            var condDecls = {};
            Object.keys(decls).forEach(function (prop) {
              condDecls[prop] = decls[prop];
            });
            condGroups[groupKey].forEach(function (rule) {
              Object.keys(rule.decls).forEach(function (prop) {
                if (inlineProps[prop] && !rule.decls[prop].important) return;
                if (condDecls[prop] && condDecls[prop].important
                  && !rule.decls[prop].important) return;
                condDecls[prop] = rule.decls[prop];
              });
            });
            var condCustoms = judgeMergeCustoms(customs, condDecls, true);
            if (judgeDeclHidden(condDecls, condCustoms)
              || judgeDeclsUnknown(condDecls, condCustoms)) {
              hidden = true;
            }
          });
        }
        if (Object.prototype.hasOwnProperty.call(attrs, "hidden")
          && !(decls.display && judgeResolvedValues(decls, "display", customs)
            .every(function (v) {
              return v !== null && v !== JUDGE_UNKNOWN_VALUE && v !== "none";
            }))) hidden = true;
        if (Object.keys(attrs).some(function (a) {
          return !judgeKnownHtmlAttr(a) || judgeAttrEnumBad(tag, a, attrs[a]);
        })) hidden = true;
        if (Object.prototype.hasOwnProperty.call(attrs, "popover")) hidden = true;
        if (tag === "dialog"
          && !Object.prototype.hasOwnProperty.call(attrs, "open")) hidden = true;
        if (el.id && jsHiddenIds[el.id] && !jsShownIds[el.id]) hidden = true;
          if (jsGenericHide || jsHiddenTags[tag]) hidden = true;
          if (tag === "details" && jsDetailsClosed) hidden = true;
          if (el.classes.some(function (c) { return jsHiddenClasses[c]; })) hidden = true;
        dynamicTargets.forEach(function (target) {
          if (hidden) return;
          if (!judgeMatchCompound(target.compound, el, true, jsChecked)) return;
          var inlineDecls = attrs.style ? judgeParseDecls(attrs.style) : {};
          if (inlineDecls.display
            && judgeResolvedValues(inlineDecls, "display", customs)
              .every(function (v) {
                return v !== null && v !== JUDGE_UNKNOWN_VALUE && v !== "none";
              })
            && !(target.decls.display && target.decls.display.important)) return;
          hidden = true;
        });
      }
      if (voidTags[tag]) {
        if (!hidden && !skipping()) out += raw;
        continue;
      }
      var frame = { tag: tag, el: el, prevSiblings: prevSiblings, childrenEls: [],
        customs: frameCustoms,
        skip: hidden || skipping(),
        suppressChildren: tag === "details"
          && !Object.prototype.hasOwnProperty.call(attrs, "open"),
        inSummary: !!(parent && (parent.inSummary
          || (parent.suppressChildren && tag === "summary"))) };
      if (frame.suppressChildren && parent && parent.inSummary) {
        frame.suppressChildren = false;
      }
      stack.push(frame);
      if (!frame.skip) out += raw;
    }
    if (!skipping()) out += src.slice(last);
    return out;
  }
  function judgeNormalize(code, course) {
    var src = stripComments(code, course);
    src = judgeBlankSuspiciousStrings(src, course);
    if (course !== "web") {
      var lines = src.split("\n"), kept = [], deadIndent = -1;
      lines.forEach(function (line) {
        var indent = line.length - line.replace(/^\s+/, "").length;
        if (deadIndent >= 0 && line.trim() && indent > deadIndent) return;
        deadIndent = -1;
        if (/^\s*if\s+False\s*:/.test(line)) { deadIndent = indent; return; }
        kept.push(line);
      });
      src = kept.join("\n");
    } else {
      src = src.replace(/if\s*\(\s*false\s*\)\s*\{[^}]*\}/g, "");
      src = judgeStripHidden(src);
      src = src.replace(/(href\s*=\s*["'])data:[^"']*(["'])/gi, "$1$2")
        .replace(/(@import\s+(?:url\(\s*)?["'])data:[^"']*(["'])/gi, "$1$2");
    }
    return src;
  }
  function bind() {
    guardPreviewFrame(document.getElementById("preview"));
    guardPreviewFrame(document.getElementById("work-preview"));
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
    var restoreRetry = document.getElementById("restore-retry");
    if (restoreRetry) restoreRetry.onclick = function () { doRestore(); };
    var run = document.getElementById("run");
    if (run) {
      run.onclick = function () {
        var code = document.getElementById("code").value;
        if (lessonCourse === "web") {
          armPreview(document.getElementById("preview"));
          document.getElementById("preview").srcdoc =
            "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'>" + PREVIEW_CSP + PREVIEW_GUARD +
            "<style>body{font-family:sans-serif;padding:18px}button{padding:9px 18px;font-size:15px}" +
            "#num{font-size:30px;font-weight:800}</style>" +
            "<script>window.onerror=function(m){parent.postMessage({gakucodeLessonError:String(m)},'*');};<\/script>" +
            "</head><body>" + code + "</body></html>";
          setMsg("実行しました。プレビューで結果を確認しましょう。ボタンがある場合は押してみましょう。", true);
        } else {
          runPython(code).then(function (r) {
            if (r && r.ok) setMsg("実行しました。出力を確認しましょう。", true);
          });
        }
      };
    }
    var check = document.getElementById("check");
    if (check) {
      check.onclick = function () {
        var code = document.getElementById("code").value;
        function judge() {
          return new RegExp(curLesson().check).test(judgeNormalize(code, lessonCourse));
        }
        function finish(ok) {
          if (ok) {
            window.GakuCodeDB.setLessonDone(curLesson().id, code).then(function () {
              setMsg("クリアです。進捗を保存しました。次のレッスンや確認問題へ進めます。", true);
            }).catch(function (e) {
              if (e && e.code === "not-cleared") {
                setMsg("まだ途中です。ヒントを見て直してみましょう。", false);
              } else {
                setMsg("クリアです。ただし進捗の保存に失敗しました。" +
                  ((e && e.message) || "通信を確認してください。"), false);
              }
            });
          } else {
            setMsg("まだ途中です。ヒントを見て直してみましょう。", false);
          }
        }
        if (lessonCourse === "web") {
          finish(judge());
        } else {
          check.disabled = true;
          checkPythonSyntax(code).then(function (r) {
            check.disabled = false;
            if (!r.ok && r.unavailable) {
              setMsg("構文確認を実行できませんでした。通信を確認して、もう一度チェックしてください。", false);
              return;
            }
            if (!r.ok) {
              setMsg("Pythonの構文エラーがあります。括弧・引用符・コロン・字下げを確認してください。", false);
              return;
            }
            finish(judge());
          });
        }
      };
    }
    var hint = document.getElementById("hint");
    if (hint) hint.onclick = function () { setMsg(curLesson().hint, false); };
    var saveWork = document.getElementById("save-work");
    if (saveWork) {
      saveWork.onclick = function () {
        var L = curLesson();
        saveWork.disabled = true;
        window.GakuCodeDB.saveWork({
          title: L.title + "（レッスン" + L.num + "）",
          course: lessonCourse === "py" ? "python" : "web",
          lessonId: L.id,
          code: document.getElementById("code").value
        }).then(function () {
          saveWork.disabled = false;
          setMsg("作品として保存しました。マイ作品から見返せます。", true);
        }).catch(function (e) {
          saveWork.disabled = false;
          setMsg((e && e.message) || "作品の保存に失敗しました。ログイン状態と通信を確認してください。", false);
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
    if (current === "quiz" && !quizAnswered[curLesson().id]) {
      var quizLessonId = curLesson().id;
      window.GakuCodeDB.getQuizResult(quizLessonId).then(function (record) {
        if (!record || current !== "quiz" || curLesson().id !== quizLessonId) return;
        quizAnswered[quizLessonId] = record;
        main.querySelectorAll(".quiz-opt").forEach(function (b) { b.disabled = true; });
        setMsg(record.correct ? "回答済みです（正解でした）。初回の回答が記録されています。"
          : "回答済みです（不正解でした）。初回の回答が記録されています。", !!record.correct);
      }).catch(function () {
        if (current === "quiz") setMsg("回答記録を読み込めませんでした。回答前に通信を確認してください。", false);
      });
    }
    main.querySelectorAll(".quiz-opt").forEach(function (b) {
      b.onclick = function () {
        var lessonId = curLesson().id;
        if (quizAnswered[lessonId]) return;
        var correct = Number(b.dataset.index) === (curLesson().quiz || {}).answerIndex;
        main.querySelectorAll(".quiz-opt").forEach(function (x) { x.disabled = true; });
        window.GakuCodeDB.saveQuizResult({ lessonId: lessonId, correct: correct, answerIndex: Number(b.dataset.index) })
          .then(function (record) {
            quizAnswered[lessonId] = record;
            var wasCorrect = !!record.correct;
            var expl = (curLesson().quiz || {}).explanation || "";
            setMsg((wasCorrect ? "正解です。" : "惜しい。") +
              "初回の回答を保存しました。回答は変更できません。" + (expl ? " " + expl : ""), wasCorrect);
            var qmsg = document.getElementById("msg"); if (qmsg) qmsg.focus();
          })
          .catch(function (e) {
            main.querySelectorAll(".quiz-opt").forEach(function (x) { x.disabled = false; });
            setMsg("回答の保存に失敗しました。もう一度選んでください。" +
              ((e && e.message) || ""), false);
          });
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
        if (!el || !tState) return;
        var phrase = tState.phrase, typed = tState.typed;
        el.setAttribute("aria-label", "お題：" + phrase);
        el.innerHTML = phrase.split("").map(function (ch, i) {
          var cls = i < typed.length ? (typed[i] === ch ? "ok" : "ng") : (i === typed.length ? "cur" : "");
          return '<span class="' + cls + '">' + (ch === " " ? "&nbsp;" : ch) + "</span>";
        }).join("");
        var total = tState.correct + tState.miss;
        var countEl = document.getElementById("t-count");
        var accEl = document.getElementById("t-acc");
        var speedEl = document.getElementById("t-speed");
        if (countEl) countEl.textContent = total;
        if (accEl) accEl.textContent = total ? Math.round(tState.correct / total * 100) + "%" : "-%";
        var elapsed = (Date.now() - tState.startAt) / 60000;
        if (speedEl) speedEl.textContent = elapsed > 0 ? Math.round(total / elapsed) : 0;
      }
      function tFinish() {
        if (!tState || tState.finished) return;
        tState.finished = true;
        clearInterval(tState.timer);
        typingTimer = null;
        var input = document.getElementById("typing-input");
        if (!input) return;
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
          '<p class="rank">ランク ' + rank + "</p><p>入力 " + total + "文字（正解 " + tState.correct +
          "／ミス累計 " + tState.miss + "）／正確さ " + acc + "%／速さ " + speed + "文字/分</p>";
        setMsg("おつかれさまでした。結果を保存しています…", true);
        window.GakuCodeDB.saveTypingResult({
          total: total, correct: tState.correct, miss: tState.miss,
          accuracy: acc, speed: speed, rank: rank
        }).then(function () {
          setMsg("おつかれさまでした。結果を保存しました。もう一度挑戦できます。", true);
        }).catch(function (e) {
          setMsg("結果の保存に失敗しました。" + ((e && e.message) || "通信を確認してください。"), false);
        });
        tStart.disabled = false;
        tStart.textContent = "もう一度スタート（60秒）";
      }
      function tBegin() {
        if (tState && tState.timer) clearInterval(tState.timer);
        var input = document.getElementById("typing-input");
        tState = {
          phrase: PHRASES[Math.floor(Math.random() * PHRASES.length)],
          typed: "", correct: 0, miss: 0,
          startAt: Date.now(), timer: null, finished: false
        };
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
        setMsg("", true);
        tRender();
        tState.timer = setInterval(function () {
          var remain = 60 - Math.floor((Date.now() - tState.startAt) / 1000);
          var timeEl = document.getElementById("t-time");
          if (!timeEl) { clearInterval(tState.timer); typingTimer = null; return; }
          timeEl.textContent = Math.max(0, remain);
          tRender();
          if (remain <= 0) tFinish();
        }, 250);
        typingTimer = tState.timer;
      }
      tStart.onclick = tBegin;
      var tRestart = document.getElementById("typing-restart");
      if (tRestart) tRestart.onclick = tBegin;
      var typingInput = document.getElementById("typing-input");
      typingInput.onpaste = function (e) { e.preventDefault(); };
      typingInput.ondrop = function (e) { e.preventDefault(); };
      typingInput.addEventListener("beforeinput", function (e) {
        if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") e.preventDefault();
      });
      typingInput.oninput = function (e) {
        if (!tState || tState.finished) return;
        var prev = tState.typed;
        var v = e.target.value.slice(0, tState.phrase.length);
        e.target.value = v;
        if (v.length > prev.length) {
          for (var i = prev.length; i < v.length; i++) {
            if (v[i] === tState.phrase[i]) tState.correct += 1;
            else tState.miss += 1;
          }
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
      var assignCancel = document.getElementById("assign-cancel");
      if (assignCancel) assignCancel.onclick = function () {
        editingAssignment = null;
        document.getElementById("assign-class").disabled = false;
        document.getElementById("assign-title").value = "";
        document.getElementById("assign-from").value = "";
        document.getElementById("assign-to").value = "";
        document.getElementById("assign-due").value = "";
        assign.textContent = "配信する";
        assignCancel.style.display = "none";
        setMsg("編集をやめました。", true);
      };
      assign.onclick = function () {
        var classId = document.getElementById("assign-class").value.trim();
        var title = document.getElementById("assign-title").value.trim();
        var fromRaw = document.getElementById("assign-from").value;
        var toRaw = document.getElementById("assign-to").value;
        var from = fromRaw === "" ? null : Number(fromRaw);
        var to = toRaw === "" ? null : Number(toRaw);
        var due = document.getElementById("assign-due").value;
        if (!classId) { setMsg("クラスを入力してください。", false); return; }
        if (!title) { setMsg("課題名を入力してください。", false); return; }
        if (title.length > 200) { setMsg("課題名は200文字以内にしてください。", false); return; }
        if ((from !== null && (!Number.isInteger(from) || from < 1 || from > 100)) ||
            (to !== null && (!Number.isInteger(to) || to < 1 || to > 100))) {
          setMsg("レッスン範囲は1〜100の整数で入力してください。", false); return;
        }
        if (from !== null && to !== null && from > to) {
          setMsg("レッスン範囲の開始は終了以下にしてください。", false); return;
        }
        if (due && due < new Date().toISOString().slice(0, 10)) {
          setMsg("期限は今日以降の日付にしてください。", false); return;
        }
        var payload = {
          classId: classId, title: title,
          course: document.getElementById("assign-course").value,
          lessonFrom: from, lessonTo: to, dueDate: due
        };
        assign.disabled = true;
        var saving = editingAssignment
          ? window.GakuCodeDB.updateAssignment(editingAssignment, payload)
          : window.GakuCodeDB.createAssignment(payload);
        saving.then(function () {
          assign.disabled = false;
          var wasEditing = !!editingAssignment;
          editingAssignment = null;
          document.getElementById("assign-class").disabled = false;
          assign.textContent = "配信する";
          if (assignCancel) assignCancel.style.display = "none";
          setMsg(wasEditing ? "課題の変更を保存しました。" : "課題を配信しました。", true);
          loadAssignments();
        }).catch(function (e) {
          assign.disabled = false;
          setMsg((e && e.message) || "保存に失敗しました。先生権限と通信を確認してください。", false);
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
  document.addEventListener("keydown", function (e) {
    if (["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(e.key) === -1) return;
    var tab = e.target && e.target.closest ? e.target.closest('[role="tab"]') : null;
    if (!tab) return;
    var list = tab.closest('[role="tablist"]');
    if (!list) return;
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var i = tabs.indexOf(tab);
    if (i === -1) return;
    e.preventDefault();
    var next = e.key === "Home" ? tabs[0] : e.key === "End" ? tabs[tabs.length - 1]
      : tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus(); next.click();
  });
  var lastRenderKey = "";
  function render() {
    if (typingTimer) { clearInterval(typingTimer); typingTimer = null; }
    editorGen += 1;
    if (monacoEditor) { monacoEditor.dispose(); monacoEditor = null; }
    var ae = document.activeElement;
    var restoreTab = ae && ae.classList && ae.classList.contains("work-tab") ? ae.dataset.file : null;
    renderNav();
    main.innerHTML = (noticeText
      ? '<div class="notice" role="alert">' + esc(noticeText) + "</div>" : "") + SCREENS[current]();
    bind();
    window.scrollTo(0, 0);
    var renderKey = current + "|" + lessonCourse + "|" +
      (current === "lesson" || current === "quiz" ? lessonIndex[lessonCourse] : "") + "|" +
      (workEditor ? (workEditor.id || "new") + ":" + workEditor.active : "");
    if (restoreTab) {
      lastRenderKey = renderKey;
      var tab = main.querySelector('.work-tab[data-file="' + restoreTab + '"]');
      if (tab) tab.focus({ preventScroll: true });
    } else if (renderKey !== lastRenderKey) {
      lastRenderKey = renderKey;
      var h1 = main.querySelector("h1");
      if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    }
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
    var html = '<div class="kb-board" aria-hidden="true">';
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
    fab.type = "button";
    fab.setAttribute("aria-haspopup", "dialog");
    fab.setAttribute("aria-expanded", "false");
    fab.className = "kb-fab";
    fab.textContent = "⌨ キーボード";
    fab.title = "キーボードマニュアルを開く";
    var overlay = document.createElement("div");
    overlay.className = "kb-overlay";
    overlay.innerHTML =
      '<div class="kb-modal" role="dialog" aria-modal="true" aria-label="キーボードマニュアル"><div style="display:flex;justify-content:space-between;align-items:center">' +
      "<h2 style='margin:0'>キーボードマニュアル</h2>" +
      '<button type="button" class="btn2" id="kb-close">閉じる</button></div>' +
      '<div class="kb-tabs" role="tablist" aria-label="キーボードの種類"><button type="button" role="tab" aria-selected="true" class="kb-tab on" data-kb="windows">Windows</button>' +
      '<button type="button" role="tab" aria-selected="false" class="kb-tab" data-kb="ipad">iPad</button></div>' +
      '<div id="kb-body" role="tabpanel" aria-label="キーボードマニュアルの内容"></div></div>';
    document.body.appendChild(fab);
    document.body.appendChild(overlay);
    var body = overlay.querySelector("#kb-body");
    body.innerHTML = kbManual("windows");
    fab.onclick = function () {
      overlay.classList.add("open");
      fab.setAttribute("aria-expanded", "true");
      overlay.querySelector("#kb-close").focus();
    };
    function closeKb() { overlay.classList.remove("open"); fab.setAttribute("aria-expanded", "false"); fab.focus(); }
    overlay.querySelector("#kb-close").onclick = closeKb;
    document.addEventListener("keydown", function (e) {
      if (!overlay.classList.contains("open")) return;
      if (e.key === "Escape") { closeKb(); return; }
      if (e.key === "Tab") {
        var focusables = overlay.querySelectorAll("button");
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    overlay.onclick = function (e) { if (e.target === overlay) closeKb(); };
    overlay.querySelectorAll(".kb-tab").forEach(function (t) {
      t.onclick = function () {
        overlay.querySelectorAll(".kb-tab").forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-selected", "false"); });
        t.classList.add("on"); t.setAttribute("aria-selected", "true");
        body.innerHTML = kbManual(t.dataset.kb);
      };
    });
  }
  function checkLaunchGate() {
    try {
      var params = new URLSearchParams(location.search);
      var hash = new URLSearchParams(location.hash.replace(/^#/, ""));
      var launch = hash.get("launch");
      if (launch) {
        sessionStorage.setItem("gakucode-launch", launch);
        history.replaceState(null, "", location.pathname);
        return true;
      }
      if (params.get("launch")) {
        history.replaceState(null, "", location.pathname);
        return false;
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
      "<li>契約が有効な学校であれば、そのまま学習を始められます</li></ol></div>" +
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
      "<p>GakuCode 本体トップの「デモを見る」から入ると、全レッスンを体験できます（先生画面はサンプル表示です）。" +
      "ご契約校の方は、GakuBoard のメニューから GakuCode を開いてください。</p>" +
      '<p class="actions" style="justify-content:center"><a class="btn" href="../" style="text-decoration:none">GakuCode 本体トップへ</a></p>' +
      "</div>";
  }
  function startIdleTimer() {
    if (idleTimer) clearTimeout(idleTimer);
    var sess = window.GakuCodeAuth.getSession();
    if (!sess || sess.demo) return;
    idleTimer = setTimeout(function () {
      window.GakuCodeAuth.signOut().then(function () {
        selectedStudent = null; workEditor = null; workDirty = false;
        current = "login";
        noticeText = "30分操作がなかったため、自動でログアウトしました。GakuBoardから開き直してください。";
        setPill("状態：未ログイン", "is-before");
        render();
      });
    }, 30 * 60 * 1000);
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, startIdleTimer, { passive: true });
  });
  function doRestore() {
    noticeText = "";
    setPill(window.GakuCodeAuth.configured ? "状態：確認中" : "状態：設定未投入", "is-before");
    return window.GakuCodeAuth.restore().then(function (sess) {
      if (sess) {
        setPill("状態：ログイン中" + (userLabel() ? "（" + userLabel() + "）" : ""), "is-login");
        current = "home";
        startIdleTimer();
        window.GakuCodeDB.ensureProfile();
        return window.GakuCodeDB.loadProgress().catch(function () {
          noticeText = "進捗を読み込めませんでした。表示は空の状態です。通信を確認して再読み込みしてください。";
        });
      }
      current = "login";
      setPill("状態：未ログイン", "is-before");
    }).catch(function () {
      current = "login";
      noticeText = "ログイン状態を確認できませんでした。再試行してください。";
    }).then(function () { render(); });
  }
  if (window.GakuCodeAuth.demoForced) {
    if (checkDemoGate()) {
      setupKeyboardManual();
      setPill("状態：デモモード", "is-demo");
      current = "home";
      render();
      window.GakuCodeDB.loadProgress().then(function () { render(); })
        .catch(function () {
          noticeText = "デモの進捗を読み込めませんでした。";
          render();
        });
    } else {
      showDemoGateBlocked();
    }
  } else if (checkLaunchGate()) {
    setupKeyboardManual();
    current = "login";
    render();
    doRestore();
  } else {
    showGateBlocked();
  }
})();
