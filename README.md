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
3. サーバー（GAS 等）: ID トークンを検証（署名・aud・exp）
4. サーバー: 契約確認のうえ、GakuCode プロジェクト用カスタムトークンを発行（クレーム: tenantId/schoolId/role/契約）

未ログイン／設定未投入の間はデモモードで動き、進捗は localStorage に保存する（DBアダプタ差し替え前提）。

## 本番投入時に必要な作業
- Firebase Authentication の承認済みドメインに GakuCode のドメインを追加
- ブラウザ用 API キーの HTTP リファラー制限に GakuCode のドメインを追加
  （GakuBoard のキーは gakuboard.f5.si / github.io に制限済みのため、そのままでは新ドメインで動かない）
- `js/config.js` に Firebase 設定を入れる（`js/config.example.js` 参照。設定値はリポジトリに秘密として扱わないが、ここには実値を書かない）
- Firebase 別プロジェクト作成、Firestore ルール投入、トークン交換サーバー（GAS）作成
- GakuBoard スーパー管理に GakuCode 契約トグル（テナント契約＋学校利用）を追加。未契約はログイン不可

## 画面（11）
1 ログイン / 2 生徒ホーム / 3 コース詳細 / 4 レッスン / 5 おまけ確認問題 / 6 タイピング /
7 マイ作品 / 8 先生ホーム・進捗 / 9 課題配信 / 10 生徒詳細 / 11 学校管理

## ローカル確認
静的ファイルのみ。`index.html` をブラウザで開くか、任意の静的サーバーで配信する。
Python レッスンは Pyodide（CDN）でブラウザ実行する。オフライン時は実行不可の案内を出す。

## レッスン
Web 100レッスン（12章）＋Python 100レッスン（12章）＝合計200レッスン。QUREO（テキスト）のスモールステップ・対話・復習・作品づくりの構成を参考に、教材はオリジナル。各レッスンにガイド文・手順・ミッション・概念チップ・実行・チェック・ヒント・おまけ確認問題を持つ。
