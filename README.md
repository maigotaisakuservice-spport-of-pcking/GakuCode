# GakuCode

ドメイン: gakucode.gakuboard.f5.si（別リポジトリ）

**GakuBoard契約者向けサービス。入口はGakuBoard経由のみ**（起動トークン付きで開く。直接アクセスはゲート画面で停止）。

学校向け学習サービス。プログラミング先行（Python＋HTML/CSS/JavaScript）。公民・株式は一旦削除（2026-12-28ユーザー指示）。
対象は中高両方。体験中心、確認問題は章末のおまけ。ガイドは小さなアイコン「ナビ」。

## 決定事項（2026-12-28）
- 名前: GakuCode
- 見た目: 落ち着いた画面。QUREO（テキストプログラミング）からは仕組みだけ借りる
  （スモールステップ、対話形式、例→やってみよう、復習、タイピング併設）。教材・キャラはコピーしない
- ログイン: Google と Microsoft
- Auth: GakuBoard の Firebase Auth を流用する（同じアカウント・UID）
  - GakuBoard 実装: `GoogleAuthProvider` と `OAuthProvider('microsoft.com')` で `signInWithPopup`
- DB保存: GakuCode 側の DB（Firebase 別プロジェクトの Firestore）。GakuBoard の Firestore には保存しない

## Auth と DB のつなぎ方（重要）
Firebase の UID をクライアントからそのまま別プロジェクトに送ると偽装できるため、本番では次の形にする。

1. ブラウザ: GakuBoard の Firebase Auth で Google / Microsoft ログイン
2. ブラウザ: Firebase ID トークンを取得
3. サーバー（Cloudflare Workers）: ID トークンを検証（署名・aud・exp）
4. サーバー: 契約確認のうえ、GakuCode プロジェクト用カスタムトークンを発行（クレーム: tenantId/schoolId/role/契約）

実装済み: `js/auth.js`（ログイン→トークン交換→カスタムトークン）、`js/db.js`
（Firestore: 進捗・作品・タイピング・確認問題・課題・提出）、`workers/token-exchange.js`
（IDトークン検証＋契約確認＋カスタムトークン発行。GAS のクォータ回避のため Workers）。
設定3点（下記）が揃うと本番モードになり、デモ表示は出ない。

デモ体験は `demo/` 配下に分離した。本体のログイン画面「デモを見る」から入った場合のみ開け、
`demo/` への直接アクセスは案内画面で止まる。デモは localStorage 保存で、
本番の契約データには触れない。

## 本番投入手順
1. Firebase プロジェクトを2つ用意する
   - GakuBoard プロジェクト（既存）: Auth 共通。承認済みドメインと
     ブラウザ用 API キーの HTTP リファラー制限へ `gakucode.gakuboard.f5.si` を追加
     （親ドメイン登録だけではサブドメインは含まれないため、明示的に追加する）
   - GakuCode プロジェクト（新規・別プロジェクト）: Firestore 有効化、
     `firebase/firestore.rules` を投入、承認済みドメインと API キー制限へ同ドメイン追加
2. Cloudflare Workers トークン交換サーバーをデプロイする（手順は `workers/README.md`）
   - サービスアカウント2件（GakuBoard 読み取り用／GakuCode 署名用）の秘密鍵は
     `wrangler secret` でのみ入れる
3. GakuBoard スーパー管理に GakuCode 契約トグル（テナント契約＋学校利用）を追加し、
   プロフィール／契約フィールドを `workers/README.md` の前提に合わせる
   （スキーマが違う場合は Workers の環境変数でコレクション・フィールド名を変更）
4. `js/config.js` に実設定を入れる（`js/config.example.js` 参照）
   - `gakuboardFirebase` / `gakucodeFirebase` / `tokenExchangeUrl` の3点
5. GakuBoard のメニュー／アプリ追加から GakuCode を開けるようにする
   （起動トークン付き `#launch=<token>` 推奨。リファラー判定のみでも入口は通る）
6. 動作確認: 契約校アカウントでログイン→進捗・作品が Firestore に保存されること、
   契約 OFF の学校で「契約が必要です」になること、直接アクセスでゲート画面になること

## 画面（11）
1 ログイン / 2 生徒ホーム / 3 コース詳細 / 4 レッスン / 5 おまけ確認問題 / 6 タイピング /
7 マイ作品 / 8 先生ホーム・進捗 / 9 課題配信 / 10 生徒詳細 / 11 学校管理

## ローカル確認
静的ファイルのみ。`index.html` をブラウザで開くか、任意の静的サーバーで配信する。
Python レッスンは Pyodide（CDN）でブラウザ実行する。オフライン時は実行不可の案内を出す。

## レッスン
Web 100レッスン（12章）＋Python 100レッスン（12章）＝合計200レッスン。QUREO（テキスト）のスモールステップ・対話・復習・作品づくりの構成を参考に、教材はオリジナル。各レッスンにガイド文・手順・ミッション・概念チップ・実行・チェック・ヒント・おまけ確認問題を持つ。
