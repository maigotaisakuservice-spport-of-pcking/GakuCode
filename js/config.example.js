// GakuCode 設定例。実値を入れて js/config.js として置く。
// Firebase 設定は GakuBoard と同じプロジェクトのものを使う（Auth 共通）。
// 事前に Firebase Authentication の承認済みドメインと、
// ブラウザ用 API キーの HTTP リファラー制限へ GakuCode のドメインを追加すること。
window.GAKUCODE_CONFIG = {
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  },
  // GakuCode 側 DB（Firebase 別プロジェクト）。未設定の間は localStorage のデモ保存。
  supabase: {
    url: "",
    anonKey: ""
  }
};
