# GakuCode トークン交換サーバー（Cloudflare Workers）セットアップ

`token-exchange.js` は、GakuBoard の ID トークンを検証し、GakuBoard 側の
プロフィールと GakuCode 契約（テナント契約＋学校利用トグル）を確認して、
契約が有効な場合だけ GakuCode プロジェクト用カスタムトークンを発行します。

GAS ではなく Workers を使う理由: GAS のクォータ（同時実行30、URL Fetch 2万/日）を
避けるため。Workers 無料枠でも通常の学校利用には十分なリクエスト数を処理できます。

CORS は `https://gakucode.gakuboard.f5.si` のみに制限しています。
リクエストはJSONのみ、本文は16KBまでです。エラー応答は一般化し、設定名や内部状態を返しません。
連打対策はプラットフォーム側のレート制限ルールで別途設定してください。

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
npx wrangler secret put LAUNCH_SECRET               # 起動トークン検証用の共有秘密（本番必須）
```

サービスアカウントの権限:

- GakuBoard 側: `roles/datastore.viewer`（プロフィール・契約の読み取り）
- GakuCode 側: `roles/firebaseauth.admin` に加えて **`roles/datastore.user` が必須**。
  判定（進捗・確認問題・タイピング）と既存ドキュメント移行の書き込みに使う。
  datastore 権限がないとログインはできても保存だけが失敗する
- 鍵は定期的に入れ替え、侵害が疑われる場合は失効して再発行し、影響範囲を確認する

秘密鍵は PEM 全文を貼り付けます（`\n` エスケープ形式でも可）。

## 3. GakuBoard 側データの前提（既定値）

既定では次の形を読みます。実際の GakuBoard スキーマと違う場合は
`wrangler.toml` の `[vars]` でコレクション名・フィールド名を変更してください。

- プロフィール: `users/{uid}` に `tenantId` / `schoolId` / `classIds`（配列）/
  `role`（student/teacher/school_admin/tenant_admin のみ。それ以外は発行拒否）/ `displayName`
- `classIds` は文字列配列で最大50件・各100文字まで。表示名は100文字まで、メールは254文字までで、
  暗号化形式（`enc:` で始まる値）はクレームに入れない
- テナント契約: `tenants/{tenantId}` の `gakucodeContract`（bool）
- 学校利用: `schools/{schoolId}` の `gakucodeEnabled`（bool）

契約トグル自体は GakuBoard スーパー管理で管理します（テナント契約＋学校利用の2段。
どちらか無効なら 403 が返り、画面は「契約が必要です」になります）。

## 4. 起動トークン（GakuBoard 経由の証明）

本番では `LAUNCH_SECRET` が必須です。未設定のまま本番公開しないでください。
起動トークンだけでの入場は、秘密が未設定なら拒否します。

- 形式: `base64url(JSON{"uid": "...", "exp": <unix秒>, "jti": "..."}) + "." + base64url(HMAC-SHA256(前半, LAUNCH_SECRET))`
  （`jti` は必須。欠落は403）
- `uid` は文字列で許可文字のみ、`exp` は数値必須で、現在時刻より後かつ10分以内のみ有効
- GakuBoard はログイン済みユーザー向けに短命で発行し、
  `https://gakucode.gakuboard.f5.si/#launch=<token>` で GakuCode を開く。
  クエリ文字列形式は使わない
- UID 不一致・期限切れ・形式不正は 403 で拒否する
- 一回限り化はDurable Object（LAUNCH_GUARD）で原子的に消費する。同時リプレイも2回目は403。
  バインディングがない場合は入場自体を拒否する（fail-closed）。失効リストKVも同様に必須。
  共有ストレージは結果整合性のため、同時利用の完全な排他にはなりません

## 4.5 先生用取得（クラス進捗・生徒詳細）

`POST /teacher/overview` と `POST /teacher/student-typing` は、先生・学校管理者・
テナント管理者だけが使えます。範囲はリクエスト本文ではなく検証済みクレーム
（tenantId / schoolId / classIds / role）だけで決め、先生は担当クラス分、
管理者は自校分だけを返します。Firestoreへ直接 `array-contains-any` で問い合わせると
セキュリティルールのクエリ証明が通らず全体が拒否されるため、この経路を使います。
複合インデックスは不要です（単一条件で取得し、範囲判定はサーバー側）。

## 5. 動作確認

- Workers URL を GET すると `{"ok":true,"service":"gakucode-token-exchange"}` が返る
- GakuCode にログインして、進捗保存・作品保存が Firestore に入ることを確認する
- 契約トグルを OFF にした学校のアカウントで「契約が必要です」になることを確認する
- ログは `npx wrangler tail` で確認できる
- 異常系として、本文なし・型不正・16KB超・期限なし／文字列の起動トークン・
  許可外の役割・クラス51件以上が拒否されることを確認する

## 6. 復旧

- 設定とルールは版管理し、誤反映時は直前の版へ戻せるようにする
- 秘密値を紛失・漏えいした場合は失効・再発行し、発行側と同時に切り替える
- データのバックアップ／時点復旧を有効化し、復旧訓練の記録を残す
- 退会・卒業・契約終了時の削除と、異動時の付け替えは運用担当が監査記録付きで実施する
