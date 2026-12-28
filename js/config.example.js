// GakuCode 本番設定例。実値を入れて js/config.js として置く。
//
// 必要な設定は3つ:
// 1. gakuboardFirebase … ログイン用。GakuBoard と同じ Firebase プロジェクトの設定。
//    事前に Firebase Authentication の承認済みドメインと、ブラウザ用 API キーの
//    HTTP リファラー制限へ gakucode.gakuboard.f5.si を追加すること。
// 2. gakucodeFirebase … データ保存用。GakuCode 専用の別 Firebase プロジェクトの設定。
//    Firestore を有効化し、firebase/firestore.rules を投入すること。
//    こちらも承認済みドメインと API キー制限へ同ドメインを追加すること。
// 3. tokenExchangeUrl … workers/token-exchange.js を Cloudflare Workers にデプロイした URL。
//    GakuBoard の ID トークンを検証し、契約確認後に GakuCode 用カスタムトークンを返す。
//
// 3つすべて入っている場合だけ本番モードになる。未投入の間はデモログインになる
// （デモ体験は demo/ 配下が正式な入口）。
window.GAKUCODE_CONFIG = {
  gakuboardFirebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  },
  gakucodeFirebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  },
  tokenExchangeUrl: ""
};
