# GakuCode トークン交換サーバー（Cloudflare Workers）セットアップ

`token-exchange.js` は、GakuBoard の ID トークンを検証し、GakuBoard 側の
プロフィールと GakuCode 契約（テナント契約＋学校利用トグル）を確認して、
契約が有効な場合だけ GakuCode プロジェクト用カスタムトークンを発行します。

GAS ではなく Workers を使う理由: GAS のクォータ（同時実行30、URL Fetch 2万/日）を
避けるため。Workers 無料枠でも通常の学校利用には十分なリクエスト数を処理できます。

CORS は `https://gakucode.gakuboard.f5.si` のみに制限しています。
リクエストはJSONのみ、本文は16KBまでです。エラー応答は一般化し、設定名や内部状態を返しません。
連打対策として Worker 内に簡易レート制限があります（同一IPで交換・先生取得
120回/分、判定600回/分。認証後は同一ユーザーで判定120回/分・先生取得60回/分。
教室の共有回線を想定した上限です）。単一アイソレート内の計数のため厳密では
ありません。より強い制限が必要な場合はプラットフォーム側のレート制限ルールを
併用してください。外部取得（Firestore・OAuth・JWKS）は8秒でタイムアウトし、
不明な kid の連打では JWKS を再取得しません（再取得は最短60秒間隔）。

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
取得はドキュメントID順にページングし、進捗20,000件・プロフィール5,000件が上限です。
上限を超えた場合は応答の `truncated` で明示し、画面にも注記が出ます。
カスタムクレームは950バイト以内に収め、超過時はクラス名から省略します
（担当クラスは最大30件）。学校ドキュメントの `tenantId` が所属テナントと
一致しない場合は契約確認で拒否します。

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

## 判定の完全性について

進捗判定はサーバー側でコードを正規化してから行います。コメント除去に加え、
ヒント文やコード片を文字列リテラルとして貼り付けただけのもの、`if False:` /
`if (false)` の中のコードは判定対象から外します。文字列を細かく分割した
連結・`join`・暗黙連結、エスケープ表記、`atob` / `decodeURIComponent` /
`String.fromCharCode` / `chr` 連結 / `bytes` などの符号化も、復号・結合した
内容で判定します。変数への代入・再代入・`+=`、配列・オブジェクト、
分割代入、テンプレート文字列や f 文字列を経由した組み立ても、定数として
追跡できる範囲で結合結果を判定します。`display:none` や `hidden` 属性、CSSクラス、JSによる
非表示化などで画面に見えない要素の中身も判定対象から外します（タブや
モーダルのように表示状態のクラスが付いた要素は対象に残ります）。
`@media` / `@supports` / `@container` / `@layer` / `@scope` やCSS入れ子で
条件付きに隠した要素も、通常の画面環境で起こり得る条件（画面幅・向き・
ダークモードなど）なら判定対象から外します。印刷専用や起こり得ない条件で
隠しただけの要素は対象に残り、逆に印刷専用・無効な条件での表示指定では
常時非表示の要素は救済されません。そのため、スマホ幅でのみ表示する要素や
スマホ幅でのみ隠す要素は判定対象になりません。チェックボックスや
ラジオボタンの状態で隠れる要素（`:checked` の兄弟セレクタや
`:not(:checked)`、`:has(:checked)` など）も、切り替えで見えなくなる
以上は判定対象から外します。`disabled` で固定された入力でも、JSから
`checked` プロパティや属性を操作したり、`disabled` を解除したり、
`type` をチェックボックスに変えたりすれば状態は変わるため、そのような
操作（変数経由・一括操作・`Object.assign` など）がある場合は切り替え
可能として扱います。計算プロパティ名（`t["che" + "cked"]`）、変数名での
`setAttribute`、定数文字列を組み立てる変数・配列・オブジェクト経由、
関数引数で要素やプロパティ名を渡す形、`eval` 経由の操作も追跡します。チェックボックスをJSで生成・移動して隠す形も
対象から外します。逆に、常時非表示の要素をチェック時のみ
表示する指定では救済されません。
外部CSS（`<link rel="stylesheet">` や `@import`、JSでのlink生成・
`adoptedStyleSheets` など）で隠す形も対象から外します。既存のlink要素へ
変数で組み立てたhrefを代入する形（計算プロパティ名・`setAttribute`・
関数引数・`innerHTML` 経由を含む）や、rel・mediaを変更して外部CSSを
有効化する形も追跡し、値を確認できない代入は安全側で対象から外します。内容が書かれた
`data:` 形式のCSSは復号して通常のCSSとして判定し、内容を確認できない
外部CSSがある場合は何が隠れるか分からないため要素を判定対象から
外します（印刷専用の指定とGoogle Fontsの読み込みは除きます。
`@media print` などの起こり得ない条件の中にある `@import` も、
囲んでいる条件を見て印刷専用として扱います。`@import` 自体の
`supports(...)` 条件（宣言・`selector()`・`not`／`and`／`or` の組み合わせ）も
真偽を判定し、成立しない条件の読み込みは対象から外しません。未知の
CSSプロパティ・メディア特性・疑似クラス・メディアタイプ・アットルールは、
将来のブラウザで対応され得るため「起こり得る条件」として安全側で扱い、
その条件で隠れる要素や外部CSS読み込みは判定対象から外します。既知の
プロパティでも未知のキーワード値（将来追加され得る列挙値）は同じく
「起こり得る条件」として扱います（数値や記号など、将来の値になり得ない
形式の無効値は対象に残ります）。要素自体に書かれた未知の
CSSプロパティ宣言（inline style、その要素に一致するCSSルール、
条件付きルール、JSの `style` 操作経由）も、将来のブラウザで
非表示に使われ得るため、その要素を判定対象から外します
（`display` / `visibility` / `content-visibility` の未知の
キーワード値も同様です。カスタムプロパティ `--*` と既知の
プロパティは対象に残ります。印刷専用・`:hover`・`@keyframes`
の中だけの未知宣言は対象に残ります）。要素自体の未知の属性
（将来の非表示属性や属性名の誤字を含む）や、JSから変数名・計算名・
関数引数・実行時の値で属性名を指定する `setAttribute` /
`toggleAttribute` / `setAttributeNS`、未知プロパティの直接・計算代入も、
将来のブラウザで非表示に使われ得るため、その要素を判定対象から
外します（`data-*` / `aria-*` と既知の属性は対象に残ります。
属性を外すだけの `removeAttribute` と、無効化する
`toggleAttribute(..., false)` は対象に残ります）。既知の属性でも
未知の列挙値（`loading="future-hide"`、`dir` / `contenteditable` /
`inputmode` などの将来追加され得る値、`rel` / `role` / `sandbox` /
`autocomplete` の未知トークン、`aria-*` の未知値、要素ごとに決まる
`type` の未知値（`input` の `type="module"` や実行されない
`script type="text/plain"` を含む）、`target="_future"` のような
未知のアンダースコア値）も、将来のブラウザで非表示に使われ得るため
その要素を判定対象から外します。JSからの `setAttribute` /
プロパティ代入（`el.loading = ...`、計算プロパティ、`Object.assign`、
関数引数経由）で未知の列挙値を設定する形や、JSで `type` を
`hidden` に変える形も追跡します。あわせて表示属性の非表示値
（`visibility="hidden"`、`display="none"`、`fill="none"`、
`opacity="0"`、`color="transparent"`）も対象から外します。
既知の列挙値（`loading="lazy"`、`rel="noopener"`、`role="button"`、
名前付き `target`、`autocomplete` の `section-*` など）は対象に
残ります。未知の列挙値は安全側に倒れるため、列挙値を誤字した
正規コードは、その要素が判定対象から外れて合格しません
（誤判定は安全側です）。自由形式の属性（`lang`、`accept`、`media`、
リンク先のMIMEタイプ、数値属性など）は値の確認対象外です。
カスタムプロパティ経由の
非表示（`display:var(--x)` に `--x:none` など）も、同一要素・祖先からの
継承・`:root` / `html` / `body`・条件付きルール・`@property` /
`CSS.registerProperty` の初期値・JSの `style.setProperty` /
`removeProperty` / `cssText` / `setAttribute("style", ...)` まで含めて
`var()` の参照（fallback・入れ子・`calc()` 等を含む）を解決して判定します。
実行時の値で決まるカスタムプロパティを非表示系プロパティが参照する場合は
安全側で対象から外し、未定義で fallback もない参照は無効な宣言として
対象に残ります（色などの通常のカスタムプロパティ利用は対象に残ります）。
印刷専用、`@keyframes` など条件でない
既知のアットルールは対象に残ります。プレビューでも外部CSSは
読み込まれません）。
確認問題の初回回答は作成専用書き込みで原子的に固定し、タイピングは
60秒測定の整合性（速さ＝入力文字数、上限1000文字）を検証します。

一括操作（`querySelectorAll` 等の `forEach` / `for...of` / 変数経由で
`hidden`・非表示スタイル・実行時クラス・未知プロパティを設定する形）、
実行時の値で決まる `classList.add`、`Proxy` / `with` / `style` の分割代入
経由の非表示化、`details` を閉じる操作も対象から外します。
ただし判定は正規表現による静的確認であり、実行結果の検証ではありません。
関数の引数や実行時の値に依存する組み立て、表示・非表示を切り替える
コードの実行順序など、
意図的な回避を完全に防ぐものではないため、進捗・確認問題・タイピングの
記録は成績に直結させず、学習の目安として扱ってください。

## 7. 権限縮小・鍵ローテーション・監視・監査・バックアップ（運用）

- GakuBoard側SAのOAuthスコープは `datastore` です（読み取り専用スコープは
  存在せず、指定するとトークン取得が失敗します）。読み取り専用化はIAM側で
  行います。
  IAMはプロジェクト全体の `roles/datastore.viewer` ではなく、対象コレクション
  （users / tenants / schools / classes）のドキュメント取得だけに絞った
  カスタムロール（`datastore.entities.get`）＋リソース名条件への移行を推奨します。
  移行後は交換・契約OFF・クラス名表示を実測してから旧ロールを外してください。
- GakuCode側SAは判定・課題配信・監査ログの書き込みに
  `datastore.entities.get/list/create/update/delete` が必要です。
  カスタムトークン署名は秘密鍵によるローカル署名のため、それだけでは
  `roles/firebaseauth.admin` は不要です。ただし失効API等を使う場合は別途必要です。
  権限を外す前に、ログイン・判定保存・課題配信/削除・先生取得を実測してください。
- 鍵ローテーションは90日ごとを目安に、新しい鍵を作成→`wrangler secret put` で
  差し替え→Worker再デプロイ→ヘルス/ログイン/保存確認→旧鍵を無効化・削除、の順で
  行い、実施日と担当を記録します。漏えい疑い時は旧鍵を即時失効し、影響範囲を確認します。
- 契約OFF後の既存セッション対策として、Firestoreルールは認証から1時間を超えた
  トークンを拒否します。画面は20分ごとに `/session/refresh` で契約・所属・失効を
  再確認してからセッションを更新し、契約が無効ならサインアウトします。
  直接Firestoreへ接続しても、最後の認証から最大1時間で読み書きできなくなります。
- 課題の作成・更新・削除は `/teacher/assignment-*` 経由のみで、GakuBoard側に
  クラスが実在し自校・自テナントと一致する場合だけ配信できます
  （学校管理者でも存在しないクラスへは配信できません）。クライアントの
  直接書き込みはルールで禁止しています。
- 重要操作（課題作成・更新・削除）は `auditLogs` コレクションへ記録します
  （クライアントからは読めません）。Workerの構造化ログと合わせ、
  Cloudflare側でエラー率・403増加のアラートを設定し、月次で監査ログを確認してください。
- バックアップは未有効化の場合は運用側で有効化が必要です（課金が前提になる場合があります）。
  例: `gcloud firestore databases update --database='(default)' --enable-pitr --project=<project>`
  （PITRは7日）、
  `gcloud firestore backups schedules create --database='(default)' --recurrence=daily --retention=7d --project=<project>`、
  週次は `--recurrence=weekly --day-of-week=SUN --retention=14w`。
  復旧は本番DBを上書きせず、新しいDBへ復元して件数・代表データを確認する訓練を
  四半期ごとに行い、結果を記録してください。有効化の有無は
  `gcloud firestore databases describe --database='(default)'` と
  `gcloud firestore backups schedules list --database='(default)'` で確認します。
