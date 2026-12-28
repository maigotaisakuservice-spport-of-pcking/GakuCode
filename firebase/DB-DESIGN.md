# GakuCode DB・契約設計

決定（2026-12-28）:
- サービス名: **GakuCode**、ドメイン: **gakucode.gakuboard.f5.si**
- 別リポジトリで作る
- DB: **Firebase（別プロジェクト）の Firestore**。GakuBoard のプロジェクトとは分ける
- 契約: **契約が必要**。契約管理は **GakuBoard のスーパー管理**で行う（GakuCabinet の契約トグルと同じ考え方）
- ログイン: Google / Microsoft。Auth は GakuBoard の Firebase Auth を流用
- 入口: **GakuBoard契約者向け。GakuBoardを経由しないアクセスでは入れない**（2026-12-28決定）。直接アクセスはゲート画面で止める

## なぜトークン交換が要るか

Firestore のセキュリティルールで使える `request.auth` は、その Firestore と同じ
Firebase プロジェクトの Auth でログインした場合だけ有効。
GakuBoard プロジェクトの Auth でログインしても、GakuCode プロジェクトの
Firestore ルールでは認証済みとして扱えない。

そのため、サーバー側（Cloudflare Workers。GAS のクォータ回避のため）で次を行う。

0. GakuBoard: ログイン済みユーザー＋契約確認のうえ、短命・使い捨ての起動トークンを発行し、
   GakuCode を `https://gakucode.gakuboard.f5.si/#launch=<token>` で開く。
   起動トークンなしの直接アクセスはゲート画面で止め、ログイン画面自体を出さない
   （リファラー判定だけでは偽装できるため、本番の判定は起動トークンのサーバー検証で行う）
1. ブラウザ: 起動トークンをサーバーへ送り、検証OK後に GakuBoard の ID トークンで認証
2. サーバー: ID トークンを検証（署名・aud・iss・exp）
3. サーバー: GakuBoard 側でプロフィール（テナント・学校・クラス・役割）と
   **GakuCode 契約（テナント契約＋学校利用トグル）**を確認
   - 未契約ならカスタムトークンを発行しない（画面は「契約が必要です」）
4. サーバー: GakuCode プロジェクト用のカスタムトークンを発行
   - クレーム: `tenantId`, `schoolId`, `classIds`, `role`, `gakucodeContract: true`
   - UID は GakuBoard の UID をそのまま使う（両プロジェクトで同一人物として扱える）
5. ブラウザ: GakuCode プロジェクトへ `signInWithCustomToken`、Firestore へ保存
   - ルールはクレームで契約・学校・役割を強制する（`firestore.rules` 参照）

サーバー実装は `workers/token-exchange.js`（サービスアカウントで Firestore 読み取り＋
カスタムトークン署名）。秘密鍵は wrangler secret にのみ置く。

## 契約管理（GakuBoard スーパー管理）

GakuCabinet と同じ2段トグルを GakuBoard 側に追加する。

- テナント契約トグル: GakuCode 契約の有効／無効（スーパー管理者のみ変更、監査ログ記録）
- 学校利用トグル: 契約テナント配下の学校ごとの利用可否
- どちらか無効なら GakuCode へは入れない（トークン発行時点で止める。
  既存セッションはトークン期限切れで自然に切れる）

## Firestore コレクション（GakuCode プロジェクト）

- `profiles/{uid}`: 表示名、役割、テナント・学校（クレームと一致する範囲のみ）
- `progress/{uid}_{lessonId}`: レッスン進捗（course: web/python、lessonId: web-1〜100 / py-1〜100、完了日時）
- `works/{workId}`: 作品（所有者 uid、タイトル、コード、公開範囲）
- `assignments/{assignmentId}`: 課題配信（先生、クラス、レッスン範囲、期限）
- `submissions/{assignmentId}_{uid}`: 提出状態、先生コメント
- `typingResults/{uid}_{timestamp}`: タイピング結果
- `quizResults/{uid}_{lessonId}`: おまけ確認問題の結果

学校・クラス・名簿の正は GakuBoard 側に置き、GakuCode 側には複製しない
（クレームで受け取る）。これで名簿の二重管理を避ける。

## 本番投入時に必要な作業

- Firebase プロジェクト `gakucode`（仮）作成、Firestore 有効化、ルール投入
- GakuBoard プロジェクト: 承認済みドメインに `gakucode.gakuboard.f5.si` 追加、
  API キーのリファラー制限にも同ドメイン追加
- DNS: `gakucode.gakuboard.f5.si` を GitHub Pages へ向ける（CNAME ファイルは配置済み）
- GakuBoard スーパー管理に GakuCode 契約トグル（テナント＋学校）を追加
- トークン交換サーバー（Cloudflare Workers）のデプロイとサービスアカウント権限設定（`workers/README.md`）
- `js/config.js` に両プロジェクトの Firebase 設定を入れる

## 未決定

- 契約料金・プラン区分
- 招待なしアカウント（GakuBoard にプロフィールがない人）の扱い
