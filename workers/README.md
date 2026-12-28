# GakuCode トークン交換サーバー（Cloudflare Workers）セットアップ

`token-exchange.js` は、GakuBoard の ID トークンを検証し、GakuBoard 側の
プロフィールと GakuCode 契約（テナント契約＋学校利用トグル）を確認して、
契約が有効な場合だけ GakuCode プロジェクト用カスタムトークンを発行します。

GAS ではなく Workers を使う理由: GAS のクォータ（同時実行30、URL Fetch 2万/日）を
避けるため。Workers 無料枠でも通常の学校利用には十分なリクエスト数を処理できます。

CORS は `https://gakucode.gakuboard.f5.si` のみに制限しています。

## 1. デプロイ

```bash
cd workers
# wrangler.toml の GAKUBOARD_PROJECT_ID を実際の値に書き換える
npx wrangler deploy
```

発行された Workers URL（例: `https://gakucode-token-exchange.<account>.workers.dev`）を
`js/config.js` の `tokenExchangeUrl` に入れます。独自ドメインを使う場合は
`wrangler.toml` の routes 例を有効化してください。

## 2. シークレット設定

秘密値はコード・wrangler.toml に書かず、`wrangler secret put` で入れます。

```bash
npx wrangler secret put GAKUBOARD_SA_EMAIL          # GakuBoard 側サービスアカウントのメール
npx wrangler secret put GAKUBOARD_SA_PRIVATE_KEY    # その秘密鍵（PEM）
npx wrangler secret put GAKUCODE_SA_EMAIL           # GakuCode 側サービスアカウントのメール
npx wrangler secret put GAKUCODE_SA_PRIVATE_KEY     # その秘密鍵（PEM）
npx wrangler secret put LAUNCH_SECRET               # 起動トークン検証用の共有秘密（本番必須推奨）
```

サービスアカウントの権限:

- GakuBoard 側: Firestore の読み取りのみ（`roles/datastore.viewer` 相当）
- GakuCode 側: カスタムトークン署名に使う。Firebase Authentication 管理者相当
  （`roles/firebaseauth.admin`）があると確実

秘密鍵は PEM 全文を貼り付けます（`\n` エスケープ形式でも可）。

## 3. GakuBoard 側データの前提（既定値）

既定では次の形を読みます。実際の GakuBoard スキーマと違う場合は
`wrangler.toml` の `[vars]` でコレクション名・フィールド名を変更してください。

- プロフィール: `users/{uid}` に `tenantId` / `schoolId` / `classIds`（配列）/
  `role`（student/teacher/school_admin/tenant_admin）/ `displayName`
- テナント契約: `tenants/{tenantId}` の `gakucodeContract`（bool）
- 学校利用: `schools/{schoolId}` の `gakucodeEnabled`（bool）

契約トグル自体は GakuBoard スーパー管理で管理します（テナント契約＋学校利用の2段。
どちらか無効なら 403 が返り、画面は「契約が必要です」になります）。

## 4. 起動トークン（GakuBoard 経由の証明）

`LAUNCH_SECRET` を設定すると、GakuBoard 側で発行した起動トークンが必須になります。

- 形式: `base64url(JSON{"uid": "...", "exp": <unix秒>}) + "." + base64url(HMAC-SHA256(前半, LAUNCH_SECRET))`
- GakuBoard はログイン済みユーザー向けに短命（例: 5分）で発行し、
  `https://gakucode.gakuboard.f5.si/#launch=<token>` で GakuCode を開く
- UID 不一致・期限切れは 403 で拒否する

未設定の間は起動トークン検証を省略します（入口ゲートと契約確認は有効なまま）。
本番では必ず設定してください。

## 5. 動作確認

- Workers URL を GET すると `{"ok":true,"service":"gakucode-token-exchange"}` が返る
- GakuCode にログインして、進捗保存・作品保存が Firestore に入ることを確認する
- 契約トグルを OFF にした学校のアカウントで「契約が必要です」になることを確認する
- ログは `npx wrangler tail` で確認できる
