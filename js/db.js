// GakuCode DB アダプタ。
// 本番: GakuCode 側 DB（Firebase 別プロジェクト）へ、Firebase ID トークン検証後に保存する。
// 現在: 設定未投入のため localStorage に保存するデモ実装。差し替えはこのファイル内だけで済む形にする。
(function () {
  var KEY = "gakucode-progress-v1";
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  window.GakuCodeDB = {
    getProgress: function () { return load(); },
    setLessonDone: function (lessonId) {
      var d = load(); d[lessonId] = { done: true, at: new Date().toISOString() }; save(d);
      return d;
    },
    isDone: function (lessonId) { return !!(load()[lessonId] && load()[lessonId].done); }
  };
})();
