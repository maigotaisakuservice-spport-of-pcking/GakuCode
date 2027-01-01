window.GAKUCODE_LESSONS = {
 "web": [
  {
   "id": "web-1",
   "num": 1,
   "chapter": "章1 HTMLの基礎",
   "title": "見出しを書く",
   "guide": "ナビ「Webページの文章には、見出しと本文の区別があります。いちばん大きな見出しは h1 タグ、その次は h2 タグで書くのです。見出しがあると、読む人が『ここには何が書いてあるか』をすぐ見つけられます。」",
   "mission": "ミッション：h1 の下に h2 タグで「活動内容」という見出しを追加し、その下に活動内容の文を1つ書こう",
   "chips": [
    "h1",
    "h2",
    "見出し",
    "タグ"
   ],
   "file": "index.html",
   "code": "<h1>吹奏楽部 紹介ページ</h1>\n<p>わたしたちは毎週火曜と金曜に音楽室で練習しています。</p>\n<!-- ここに h2 の見出しと文を追加しよう -->",
   "check": "<h2>\\s*活動内容\\s*</h2>",
   "hint": "ヒント：見出しは <h2>活動内容</h2> のように、開始タグと終了タグで文字をはさみます。終了タグの / を忘れやすいので注意。",
   "steps": [
    "まず実行して、h1 の見出しが大きく表示されることを確認する",
    "コメントの行の下に <h2>活動内容</h2> を書く",
    "その下に <p>〜</p> で活動内容を1文書く",
    "もう一度実行して、見出しの大きさの違いを見る"
   ],
   "quiz": {
    "q": "ページでいちばん大きな見出しを書くタグはどれ？",
    "options": [
     "<h1>",
     "<p>",
     "<br>"
    ],
    "answerIndex": 0
   },
   "curriculum": "中学校・技術「情報の技術」Webページの仕組み",
   "fun": "自由チャレンジ：「見出しを書く」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-2",
   "num": 2,
   "chapter": "章1 HTMLの基礎",
   "title": "段落と改行",
   "guide": "ナビ「文章のまとまりは p タグで段落にします。でも、コードの中で改行しても、ブラウザでは1行につながって表示されてしまうのです。途中で改行したいときは br タグを使います。」",
   "mission": "ミッション：1つ目の段落の文の途中に <br> を入れて、2行に分けて表示しましょう",
   "chips": [
    "p",
    "br",
    "段落",
    "改行"
   ],
   "file": "index.html",
   "code": "<h1>文化祭のお知らせ</h1>\n<p>今年の文化祭は10月18日に開かれます。入場は無料です。</p>\n<p>体育館では合唱コンクールを行います。</p>",
   "check": "<br\\s*/?>",
   "hint": "ヒント：<br> は終了タグがいらない特別なタグです。「開かれます。」の後ろに入れると、そこで改行されます。",
   "steps": [
    "まず実行して、文が1行につながることを確認する",
    "「開かれます。」の直後に <br> を入れる",
    "実行して2行に分かれたか確認する",
    "段落（p）と改行（br）の見た目の違いを比べる"
   ],
   "quiz": {
    "q": "文の途中で改行したいときに使うタグはどれ？",
    "options": [
     "<hr>",
     "<br>",
     "<p>"
    ],
    "answerIndex": 1
   },
   "curriculum": "中学校・技術「情報の技術」Webページの仕組み",
   "fun": "自由チャレンジ：「段落と改行」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-3",
   "num": 3,
   "chapter": "章1 HTMLの基礎",
   "title": "リンクを作る",
   "guide": "ナビ「Webページ同士はリンクでつながっています。a タグの href 属性に行き先のアドレスを書くと、クリックできる文字になるのです。href を書き忘れると、ただの文字になってしまいます。」",
   "mission": "ミッション：「文部科学省のサイトへ」という文字に、https://www.mext.go.jp/ へのリンクを付けよう",
   "chips": [
    "a",
    "href",
    "リンク",
    "属性"
   ],
   "file": "index.html",
   "code": "<h1>調べ学習リンク集</h1>\n<p>学習に役立つサイトを集めました。</p>\n<ul>\n  <li>文部科学省のサイトへ</li>\n</ul>",
   "check": "<a\\s+[^>]*href=[\"']https://www\\.mext\\.go\\.jp/?[\"'][^>]*>\\s*文部科学省のサイトへ\\s*</a>",
   "hint": "ヒント：<a href='https://www.mext.go.jp/'>文部科学省のサイトへ</a> の形です。アドレスは href の中、表示する文字はタグの間です。",
   "steps": [
    "まず実行して、文字がただの文であることを確認する",
    "li の中の文字を a タグではさむ",
    "href 属性にアドレスを書く",
    "実行して、文字が青くなりクリックできるか確認する"
   ],
   "quiz": {
    "q": "リンクの行き先アドレスを書く属性はどれ？",
    "options": [
     "src",
     "alt",
     "href"
    ],
    "answerIndex": 2
   },
   "curriculum": "中学校・技術「情報の技術」Webページの仕組み",
   "fun": "自由チャレンジ：「リンクを作る」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-4",
   "num": 4,
   "chapter": "章1 HTMLの基礎",
   "title": "画像を入れる",
   "guide": "ナビ「画像は img タグで入れます。src に画像の場所、alt には画像が見えない人のための説明を書くのです。width で横幅も変えられます。」",
   "mission": "ミッション：img タグの width を 200 に変えて、画像を大きく表示しましょう",
   "chips": [
    "img",
    "src",
    "alt",
    "width"
   ],
   "file": "index.html",
   "code": "<h1>校庭の様子</h1>\n<img src='data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"400\" height=\"200\"><rect width=\"400\" height=\"200\" fill=\"%237ec850\"/><circle cx=\"330\" cy=\"50\" r=\"30\" fill=\"%23ffd93d\"/></svg>' alt='緑の校庭と太陽のイラスト' width='100'>\n<p>晴れた日の校庭です。</p>",
   "check": "<img[^>]*width=[\"']200[\"']",
   "hint": "ヒント：width='100' の数字だけを 200 に変えます。alt の説明文はそのまま残しましょう。",
   "steps": [
    "まず実行して、小さな画像が表示されることを確認する",
    "img タグの width の値を 200 に変える",
    "実行して画像が大きくなったか確認する",
    "alt の説明が何のためにあるか考える"
   ],
   "quiz": {
    "q": "img タグの alt 属性には何を書く？",
    "options": [
     "画像の説明文",
     "画像のファイルサイズ",
     "リンク先のアドレス"
    ],
    "answerIndex": 0
   },
   "curriculum": "中学校・技術「情報の技術」Webページの仕組み",
   "fun": "自由チャレンジ：「画像を入れる」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-5",
   "num": 5,
   "chapter": "章1 HTMLの基礎",
   "title": "リストを作る",
   "guide": "ナビ「持ち物や係の一覧みたいに、並べたいものはリストにすると見やすいです。ul がリスト全体、li が1つ1つの項目です。番号付きにしたいときは ol を使うのです。」",
   "mission": "ミッション：委員会リストに「図書委員」を li タグで追加して、4項目にしましょう",
   "chips": [
    "ul",
    "li",
    "リスト",
    "ol"
   ],
   "file": "index.html",
   "code": "<h1>クラスの委員会</h1>\n<ul>\n  <li>学級委員</li>\n  <li>保健委員</li>\n  <li>給食委員</li>\n</ul>",
   "check": "<li>\\s*図書委員\\s*</li>",
   "hint": "ヒント：ほかの li の行をまねして、</ul> の前に <li>図書委員</li> の行を増やします。",
   "steps": [
    "まず実行して、点付きのリストを確認する",
    "</ul> の前に新しい li の行を追加する",
    "実行して4項目になったか確認する",
    "ul を ol に変えるとどうなるか試してみる"
   ],
   "quiz": {
    "q": "番号付きリストを作るタグはどれ？",
    "options": [
     "<ul>",
     "<ol>",
     "<li>"
    ],
    "answerIndex": 1
   },
   "curriculum": "中学校・技術「情報の技術」Webページの仕組み",
   "fun": "自由チャレンジ：「リストを作る」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-6",
   "num": 6,
   "chapter": "章1 HTMLの基礎",
   "title": "表を作る",
   "guide": "ナビ「時間割みたいな表は table タグで作ります。tr が横1行、th が見出しのマス、td が普通のマスです。行を増やすときは tr のまとまりを増やすのです。」",
   "mission": "ミッション：時間割表に「金曜日」の行を追加しよう（1時間目は英語にすること）",
   "chips": [
    "table",
    "tr",
    "th",
    "td"
   ],
   "file": "index.html",
   "code": "<h1>1年A組 時間割</h1>\n<table border='1'>\n  <tr><th>曜日</th><th>1時間目</th><th>2時間目</th></tr>\n  <tr><td>月曜日</td><td>国語</td><td>数学</td></tr>\n  <tr><td>火曜日</td><td>理科</td><td>社会</td></tr>\n</table>",
   "check": "<tr>\\s*<td>\\s*金曜日\\s*</td>\\s*<td>\\s*英語\\s*</td>",
   "hint": "ヒント：火曜日の行をまねして、</table> の前に <tr><td>金曜日</td><td>英語</td><td>体育</td></tr> のような行を足します。",
   "steps": [
    "まず実行して、表の形を確認する",
    "火曜日の tr の行を参考に、新しい行を書く",
    "金曜日・英語・好きな教科の順に td を3つ書く",
    "実行して行が増えたか確認する"
   ],
   "quiz": {
    "q": "表の横1行を表すタグはどれ？",
    "options": [
     "<td>",
     "<th>",
     "<tr>"
    ],
    "answerIndex": 2
   },
   "curriculum": "中学校・技術「情報の技術」Webページの仕組み",
   "fun": "自由チャレンジ：「表を作る」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-7",
   "num": 7,
   "chapter": "章2 CSSでデザイン",
   "title": "文字に色を付ける",
   "guide": "ナビ「見た目を変えるのは CSS の仕事です。style タグの中に『どのタグを、どう変えるか』を書くのです。文字の色は color で指定します。色の名前でも、#から始まる番号でも書けるのです。」",
   "mission": "ミッション：h1 の文字色を gray から crimson（深い赤）に変えよう",
   "chips": [
    "CSS",
    "color",
    "style",
    "セレクタ"
   ],
   "file": "index.html",
   "code": "<style>\n  h1 { color: gray; }\n  p { color: #333333; }\n</style>\n<h1>合唱コンクール</h1>\n<p>今年の課題曲が決まりました。</p>",
   "check": "h1\\s*\\{[^}]*color:\\s*(crimson|#dc143c)",
   "hint": "ヒント：h1 { color: gray; } の gray を crimson に書き換えます。最後のセミコロン（;）を消さないように。",
   "steps": [
    "まず実行して、見出しが灰色なのを確認する",
    "color: gray を color: crimson に変える",
    "実行して見出しが赤くなったか確認する",
    "p の色も好きな色に変えてみる"
   ],
   "quiz": {
    "q": "文字の色を指定するCSSの書き方はどれ？",
    "options": [
     "color: red;",
     "font-color: red;",
     "text: red;"
    ],
    "answerIndex": 0
   },
   "curriculum": "中学校・技術「情報の技術」デザインと表現",
   "fun": "自由チャレンジ：「文字に色を付ける」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-8",
   "num": 8,
   "chapter": "章2 CSSでデザイン",
   "title": "文字の大きさ",
   "guide": "ナビ「文字の大きさは font-size で変えられます。単位は px（ピクセル）を使うことが多いのです。大事な数字や見出しを大きくすると、目立たせたいものが一目で分かります。」",
   "mission": "ミッション：スコアの数字（.score）の font-size を 32px にして大きく表示しましょう",
   "chips": [
    "font-size",
    "px",
    "クラス",
    ".score"
   ],
   "file": "index.html",
   "code": "<style>\n  .score { font-size: 16px; font-weight: bold; }\n</style>\n<h1>試合結果</h1>\n<p>サッカー部 対 ライバル校</p>\n<p class='score'>3 - 1</p>",
   "check": "\\.score\\s*\\{[^}]*font-size:\\s*32px",
   "hint": "ヒント：.score { font-size: 16px; ... } の 16px を 32px に変えます。クラス名の前のドット（.）が目印です。",
   "steps": [
    "まず実行して、スコアが普通の大きさなのを確認する",
    "font-size の値を 32px に変える",
    "実行してスコアが大きくなったか確認する",
    "48px にするとどうなるか試してみる"
   ],
   "quiz": {
    "q": "CSSでクラスを指定するとき、クラス名の前に付ける記号は？",
    "options": [
     "#",
     ".",
     "@"
    ],
    "answerIndex": 1
   },
   "curriculum": "中学校・技術「情報の技術」デザインと表現",
   "fun": "自由チャレンジ：「文字の大きさ」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-9",
   "num": 9,
   "chapter": "章2 CSSでデザイン",
   "title": "余白を整える",
   "guide": "ナビ「文字がぎゅうぎゅうに詰まっていると読みにくいですね。箱の内側の余白は padding、外側の余白は margin で空けられます。余白があるだけで、ページはぐっと読みやすくなるのです。」",
   "mission": "ミッション：お知らせカード（.card）の padding を 24px にして、内側にゆとりを作ろう",
   "chips": [
    "padding",
    "margin",
    "余白",
    "background"
   ],
   "file": "index.html",
   "code": "<style>\n  .card {\n    background: #fff7e0;\n    padding: 8px;\n    border: 1px solid #e0c060;\n  }\n</style>\n<div class='card'>\n  <h2>明日の持ち物</h2>\n  <p>習字道具と、給食のエプロンを忘れずに。</p>\n</div>",
   "check": "padding:\\s*24px",
   "hint": "ヒント：padding: 8px; の数字を 24px に変えます。文字と枠の間が広がります。",
   "steps": [
    "まず実行して、文字が枠に近いことを確認する",
    "padding の値を 24px に変える",
    "実行して内側の余白が広がったか確認する",
    "margin: 20px; も足して外側の余白も見てみる"
   ],
   "quiz": {
    "q": "箱の内側の余白を指定するのはどれ？",
    "options": [
     "margin",
     "border",
     "padding"
    ],
    "answerIndex": 2
   },
   "curriculum": "中学校・技術「情報の技術」デザインと表現",
   "fun": "自由チャレンジ：「余白を整える」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-10",
   "num": 10,
   "chapter": "章2 CSSでデザイン",
   "title": "横に並べる",
   "guide": "ナビ「カードや写真を横に並べたいときは、親の箱に display: flex と書くのが定番です。中のものが横一列に並んで、gap で間隔も空けられるのです。」",
   "mission": "ミッション：.row に display: flex を書いて、3つの部活動カードを横に並べよう",
   "chips": [
    "display: flex",
    "gap",
    "横並び",
    "レイアウト"
   ],
   "file": "index.html",
   "code": "<style>\n  .row { gap: 12px; }\n  .club {\n    background: #e8f4ff;\n    padding: 16px;\n    border-radius: 8px;\n  }\n</style>\n<div class='row'>\n  <div class='club'>サッカー部</div>\n  <div class='club'>吹奏楽部</div>\n  <div class='club'>美術部</div>\n</div>",
   "check": "\\.row\\s*\\{[^}]*display:\\s*flex",
   "hint": "ヒント：.row { gap: 12px; } の中に display: flex; を足します。親の箱に書くのがポイントです。",
   "steps": [
    "まず実行して、カードが縦に並ぶことを確認する",
    ".row の中に display: flex; を追加する",
    "実行して横に並んだか確認する",
    "gap の数字を変えて間隔の変化を見る"
   ],
   "quiz": {
    "q": "中の要素を横に並べるために親に書くのはどれ？",
    "options": [
     "display: flex;",
     "float: left;",
     "text-align: center;"
    ],
    "answerIndex": 0
   },
   "curriculum": "中学校・技術「情報の技術」デザインと表現",
   "fun": "自由チャレンジ：「横に並べる」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-11",
   "num": 11,
   "chapter": "章2 CSSでデザイン",
   "title": "カードを作る",
   "guide": "ナビ「カードらしい見た目は、角の丸みと影で作れます。border-radius で角を丸く、box-shadow で影を付けると、紙のカードが浮いているように見えるのです。」",
   "mission": "ミッション：図書カード（.book）に border-radius: 16px を書いて、角を丸くしましょう",
   "chips": [
    "border-radius",
    "box-shadow",
    "カード",
    "影"
   ],
   "file": "index.html",
   "code": "<style>\n  .book {\n    background: white;\n    border: 1px solid #cccccc;\n    padding: 20px;\n    width: 240px;\n    box-shadow: 0 4px 12px rgba(0,0,0,0.15);\n  }\n</style>\n<div class='book'>\n  <h2>おすすめの本</h2>\n  <p>『星空の図鑑』図書室の新着コーナーにあります。</p>\n</div>",
   "check": "border-radius:\\s*16px",
   "hint": "ヒント：.book の中に border-radius: 16px; の行を足します。数字が大きいほど丸くなります。",
   "steps": [
    "まず実行して、角が四角いカードを確認する",
    ".book の中に border-radius: 16px; を追加する",
    "実行して角が丸くなったか確認する",
    "box-shadow の数字を変えて影の変化を見る"
   ],
   "quiz": {
    "q": "角を丸くするCSSはどれ？",
    "options": [
     "border-color",
     "border-radius",
     "border-width"
    ],
    "answerIndex": 1
   },
   "curriculum": "中学校・技術「情報の技術」デザインと表現",
   "fun": "自由チャレンジ：「カードを作る」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-12",
   "num": 12,
   "chapter": "章2 CSSでデザイン",
   "title": "自己紹介ページ",
   "guide": "ナビ「章2の仕上げに、自己紹介ページを作ろう。見出し・段落・リスト・色・余白、これまで習ったものを全部使います。自分のページになると、CSSの効果がよく分かるはずです。」",
   "mission": "ミッション：「趣味：」で始まる段落を追加して、自分の趣味を書こう（例：趣味：読書とサッカー）",
   "chips": [
    "自己紹介",
    "復習",
    "HTML",
    "CSS"
   ],
   "file": "index.html",
   "code": "<style>\n  body { font-family: sans-serif; }\n  .profile {\n    background: #f0f7ff;\n    padding: 24px;\n    border-radius: 16px;\n    max-width: 420px;\n  }\n  h1 { color: #2563eb; }\n</style>\n<div class='profile'>\n  <h1>自己紹介</h1>\n  <p>名前：さくら</p>\n  <p>好きな教科：理科</p>\n  <!-- ここに趣味の段落を追加しよう -->\n</div>",
   "check": "<p>\\s*趣味：[^<]{2,}</p>",
   "hint": "ヒント：コメントの場所に <p>趣味：読書</p> のような行を足します。名前や好きな教科も自分のものに変えてみましょう。",
   "steps": [
    "まず実行して、自己紹介カードの見た目を確認する",
    "趣味の段落を追加する",
    "名前と好きな教科を自分のものに書き換える",
    "h1 の色を好きな色に変えて仕上げる"
   ],
   "quiz": {
    "q": "自己紹介カードの背景色を指定しているCSSはどれ？",
    "options": [
     "color",
     "font-size",
     "background"
    ],
    "answerIndex": 2
   },
   "curriculum": "中学校・技術「情報の技術」デザインと表現",
   "fun": "自由チャレンジ：「自己紹介ページ」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-13",
   "num": 13,
   "chapter": "章3 JavaScriptの基礎",
   "title": "変数を使う",
   "guide": "ナビ「ここから JavaScript でページを動かします。変数は、名前の付いた箱みたいなもの。let score = 50 と書くと、score という箱に 50 が入るのです。箱の中身を変えれば、表示も変わります。」",
   "mission": "ミッション：変数 score の値を 50 から 80 に変えて、表示される点数を変えよう",
   "chips": [
    "let",
    "変数",
    "代入",
    "textContent"
   ],
   "file": "index.html",
   "code": "<h1>テストの点数</h1>\n<p id='result'></p>\n<script>\n  let score = 50;\n  result.textContent = 'あなたの点数は ' + score + ' 点です';\n</script>",
   "check": "let\\s+score\\s*=\\s*80\\b",
   "hint": "ヒント：let score = 50; の 50 を 80 に変えるだけです。表示の文は変数を参照しているので、自動で変わります。",
   "steps": [
    "まず実行して、50点と表示されることを確認する",
    "score の値を 80 に変える",
    "実行して表示が80点に変わったか確認する",
    "score + 10 にするとどうなるか試す"
   ],
   "quiz": {
    "q": "変数を作るキーワードはどれ？",
    "options": [
     "let",
     "var-name",
     "box"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」",
   "fun": "自由チャレンジ：「変数を使う」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-14",
   "num": 14,
   "chapter": "章3 JavaScriptの基礎",
   "title": "ボタンで動かす",
   "guide": "ナビ「ボタンが押されたときに何かさせるには、onclick に『やること』を書きます。押す前は静かなページでも、押した瞬間に文字が変わる。ここがWebアプリの入り口です。」",
   "mission": "ミッション：ボタンを押したらメッセージが「押された！」に変わるように、textContent の中身を書き換えよう",
   "chips": [
    "onclick",
    "ボタン",
    "イベント",
    "textContent"
   ],
   "file": "index.html",
   "code": "<h1>ボタン実験</h1>\n<p id='msg'>まだ押されていません</p>\n<button id='btn'>押してね</button>\n<script>\n  btn.onclick = () => {\n    msg.textContent = 'まだです';\n  };\n</script>",
   "check": "textContent\\s*=\\s*['\"]押された！['\"]",
   "hint": "ヒント：onclick の中の 'まだです' を '押された！' に変えます。引用符（'）は消さないように。",
   "steps": [
    "まず実行して、ボタンを押してみる",
    "textContent の文字を「押された！」に変える",
    "実行してボタンを押し、文字が変わるか確認する",
    "自分の好きなメッセージにも変えてみる"
   ],
   "quiz": {
    "q": "ボタンがクリックされたときの処理を書くのはどれ？",
    "options": [
     "onload",
     "onclick",
     "onchange"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」",
   "fun": "自由チャレンジ：「ボタンで動かす」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-15",
   "num": 15,
   "chapter": "章3 JavaScriptの基礎",
   "title": "条件で分ける",
   "guide": "ナビ「『暑かったら半袖、そうでなければ長袖』みたいに、条件で動きを変えるのが if 文です。条件が成り立つときと、成り立たないとき（else）で、違う処理ができるのです。」",
   "mission": "ミッション：変数 temp を 28 から 35 に変えて、「暑い！水分補給をしましょう」と表示させよう",
   "chips": [
    "if",
    "else",
    "条件",
    "比較"
   ],
   "file": "index.html",
   "code": "<h1>今日の服装アドバイス</h1>\n<p id='advice'></p>\n<script>\n  let temp = 28;\n  if (temp >= 30) {\n    advice.textContent = '暑い！水分補給をしよう';\n  } else {\n    advice.textContent = '過ごしやすい気温です';\n  }\n</script>",
   "check": "let\\s+temp\\s*=\\s*35\\b",
   "hint": "ヒント：temp の値を 35 にすると、temp >= 30 の条件が成り立って、上の文が表示されます。",
   "steps": [
    "まず実行して、どちらの文が出るか確認する",
    "temp を 35 に変える",
    "実行して表示が切り替わったか確認する",
    "条件の 30 を 40 に変えるとどうなるか試す"
   ],
   "quiz": {
    "q": "条件が成り立たないときに実行されるのはどれ？",
    "options": [
     "if の中",
     "どちらも実行されない",
     "else の中"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」",
   "fun": "自由チャレンジ：「条件で分ける」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-16",
   "num": 16,
   "chapter": "章3 JavaScriptの基礎",
   "title": "繰り返す",
   "guide": "ナビ「同じことを何回も書くのは大変だですね。for 文を使うと、決まった回数だけ処理を繰り返せます。星を3個出すのも10個出すのも、数字を変えるだけなのです。」",
   "mission": "ミッション：for 文の条件 i < 3 を i < 10 に変えて、星を10個表示しましょう",
   "chips": [
    "for",
    "繰り返し",
    "ループ",
    "i"
   ],
   "file": "index.html",
   "code": "<h1>星を並べよう</h1>\n<p id='stars' style='font-size:28px'></p>\n<script>\n  let text = '';\n  for (let i = 0; i < 3; i++) {\n    text = text + '★';\n  }\n  stars.textContent = text;\n</script>",
   "check": "for\\s*\\(\\s*let\\s+i\\s*=\\s*0\\s*;\\s*i\\s*<\\s*10\\s*;",
   "hint": "ヒント：i < 3 の 3 を 10 に変えます。i は 0 から始まって、1ずつ増えていきます。",
   "steps": [
    "まず実行して、星が3個出ることを確認する",
    "条件を i < 10 に変える",
    "実行して星が10個になったか数える",
    "★ を ♥ に変えてみる"
   ],
   "quiz": {
    "q": "for (let i = 0; i < 5; i++) は何回繰り返す？",
    "options": [
     "5回",
     "4回",
     "6回"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」",
   "fun": "自由チャレンジ：「繰り返す」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-17",
   "num": 17,
   "chapter": "章3 JavaScriptの基礎",
   "title": "入力を受け取る",
   "guide": "ナビ「input タグで、使う人が文字を入力できます。入力された文字は .value で取り出せるのです。名前を入れたら挨拶が返ってくる、みたいな仕組みが作れます。」",
   "mission": "ミッション：挨拶文に nameInput.value を使って、入力した名前で挨拶できるようにしましょう",
   "chips": [
    "input",
    "value",
    "入力",
    "挨拶"
   ],
   "file": "index.html",
   "code": "<h1>挨拶アプリ</h1>\n<input id='nameInput' placeholder='名前を入力'>\n<button id='btn'>挨拶する</button>\n<p id='msg'></p>\n<script>\n  btn.onclick = () => {\n    msg.textContent = 'こんにちは、ゲストさん！';\n  };\n</script>",
   "check": "nameInput\\.value",
   "hint": "ヒント：'こんにちは、' + nameInput.value + 'さん！' のように、+ でつなげて文を作ります。",
   "steps": [
    "まず実行して、名前を入れてボタンを押してみる",
    "挨拶文の「ゲスト」の部分を nameInput.value に置き換える",
    "実行して、自分の名前で挨拶されるか確認する",
    "空っぽのまま押すとどうなるか試す"
   ],
   "quiz": {
    "q": "入力欄に入力された文字を取り出すのはどれ？",
    "options": [
     ".text",
     ".value",
     ".input"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」",
   "fun": "自由チャレンジ：「入力を受け取る」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-18",
   "num": 18,
   "chapter": "章3 JavaScriptの基礎",
   "title": "おみくじ作り",
   "guide": "ナビ「章3の仕上げはおみくじです。Math.random() でランダムな数を作って、配列から運勢を1つ選ぶのです。押すたびに結果が変わるのが楽しいところです。」",
   "mission": "ミッション：運勢の配列に「中吉」を追加して、4種類の運勢が出るようにしましょう",
   "chips": [
    "Math.random",
    "配列",
    "ランダム",
    "おみくじ"
   ],
   "file": "index.html",
   "code": "<h1>今日の運勢</h1>\n<p id='result' style='font-size:32px'>？</p>\n<button id='btn'>おみくじを引く</button>\n<script>\n  let fortunes = ['大吉', '小吉', '凶'];\n  btn.onclick = () => {\n    let index = Math.floor(Math.random() * fortunes.length);\n    result.textContent = fortunes[index];\n  };\n</script>",
   "check": "fortunes\\s*=\\s*\\[[^\\]]*['\"]中吉['\"]",
   "hint": "ヒント：配列の中に , '中吉' を足します。fortunes.length が自動で4になるので、選ぶ側のコードは変えなくて大丈夫です。",
   "steps": [
    "まず実行して、何回か引いてみる",
    "配列に「中吉」を追加する",
    "実行して中吉が出るまで引いてみる",
    "自分の考えた運勢も足してみる"
   ],
   "quiz": {
    "q": "ランダムな数を作るのはどれ？",
    "options": [
     "Math.floor()",
     "Math.max()",
     "Math.random()"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」",
   "fun": "自由チャレンジ：「おみくじ作り」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-19",
   "num": 19,
   "chapter": "章4 JavaScript応用",
   "title": "配列を使う",
   "guide": "ナビ「配列は、たくさんの値を1つの変数にまとめて入れる仕組みです。番号は0から始まるのがポイント。push を使うと、後から項目を追加することもできるのです。」",
   "mission": "ミッション：subjects.push('理科') を書いて、教科リストに理科を追加しましょう",
   "chips": [
    "配列",
    "push",
    "添字",
    "length"
   ],
   "file": "index.html",
   "code": "<h1>好きな教科リスト</h1>\n<ul id='list'></ul>\n<script>\n  let subjects = ['国語', '数学', '英語'];\n  // ここで理科を追加しよう\n  list.innerHTML = subjects.map(s => '<li>' + s + '</li>').join('');\n</script>",
   "check": "subjects\\.push\\(\\s*['\"]理科['\"]\\s*\\)",
   "hint": "ヒント：コメントの場所に subjects.push('理科'); と書きます。表示する行より前に書くのが大事です。",
   "steps": [
    "まず実行して、3教科が表示されることを確認する",
    "コメントの場所に push の行を追加する",
    "実行して理科が増えたか確認する",
    "自分の好きな教科も push してみる"
   ],
   "quiz": {
    "q": "配列 subjects の最初の要素を取り出すのはどれ？",
    "options": [
     "subjects[0]",
     "subjects[1]",
     "subjects.first"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」応用",
   "fun": "自由チャレンジ：「配列を使う」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-20",
   "num": 20,
   "chapter": "章4 JavaScript応用",
   "title": "オブジェクト",
   "guide": "ナビ「オブジェクトは、名前と値のペアをまとめたものです。生徒1人分の『名前・学年・部活』みたいに、関係のある情報を1つにまとめられるのです。取り出すときは student.name のように書きます。」",
   "mission": "ミッション：student オブジェクトに club: '吹奏楽部' を追加して、部活も表示されるようにしましょう",
   "chips": [
    "オブジェクト",
    "プロパティ",
    "キー",
    "値"
   ],
   "file": "index.html",
   "code": "<h1>生徒カード</h1>\n<p id='card'></p>\n<script>\n  let student = { name: 'さくら', grade: 1 };\n  card.textContent = student.name + 'さん（' + student.grade + '年生）部活：' + (student.club || '未登録');\n</script>",
   "check": "club:\\s*['\"]吹奏楽部['\"]",
   "hint": "ヒント：{ name: 'さくら', grade: 1 } の中に , club: '吹奏楽部' を足します。カンマを忘れるとエラーになります。",
   "steps": [
    "まず実行して、部活が「未登録」なのを確認する",
    "オブジェクトに club を追加する",
    "実行して吹奏楽部と表示されるか確認する",
    "自分の部活や趣味に変えてみる"
   ],
   "quiz": {
    "q": "オブジェクト student の name を取り出すのはどれ？",
    "options": [
     "student[name]",
     "student.name",
     "name.student"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」応用",
   "fun": "自由チャレンジ：「オブジェクト」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-21",
   "num": 21,
   "chapter": "章4 JavaScript応用",
   "title": "関数にまとめる",
   "guide": "ナビ「同じ処理を何回も使うときは、関数にまとめると便利です。名前を付けておけば、呼ぶだけで実行できるのです。引数で値を渡して、return で結果を返すこともできます。」",
   "mission": "ミッション：greet 関数が「名前さん、こんにちは」と返すように、return の行を書き換えよう",
   "chips": [
    "function",
    "引数",
    "return",
    "再利用"
   ],
   "file": "index.html",
   "code": "<h1>挨拶関数</h1>\n<p id='msg'></p>\n<script>\n  function greet(name) {\n    return 'こんにちは';\n  }\n  msg.textContent = greet('さくら') + '／' + greet('たろう');\n</script>",
   "check": "return\\s+name\\s*\\+\\s*['\"]さん、こんにちは['\"]",
   "hint": "ヒント：return name + 'さん、こんにちは'; と書きます。引数 name は引用符で囲まないのがポイントです。",
   "steps": [
    "まず実行して、名前が出ないことを確認する",
    "return の行を書き換える",
    "実行して2人分の挨拶が出るか確認する",
    "greet('先生') も足してみる"
   ],
   "quiz": {
    "q": "関数から結果を返すキーワードはどれ？",
    "options": [
     "back",
     "send",
     "return"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」応用",
   "fun": "自由チャレンジ：「関数にまとめる」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-22",
   "num": 22,
   "chapter": "章4 JavaScript応用",
   "title": "タイマー",
   "guide": "ナビ「setInterval を使うと、決まった間隔で処理を繰り返せます。時計やカウントダウンが作れるのです。止めたいときは clearInterval を使います。」",
   "mission": "ミッション：カウントが5になったら止まるように、if (count >= 5) で clearInterval を呼ぶ処理を追加しましょう",
   "chips": [
    "setInterval",
    "clearInterval",
    "タイマー",
    "ミリ秒"
   ],
   "file": "index.html",
   "code": "<h1>カウントアップ</h1>\n<p id='num' style='font-size:40px'>0</p>\n<script>\n  let count = 0;\n  let timer = setInterval(() => {\n    count = count + 1;\n    num.textContent = count;\n    // ここに、5で止める処理を追加しよう\n  }, 1000);\n</script>",
   "check": "if\\s*\\(\\s*count\\s*>=\\s*5\\s*\\)\\s*\\{?\\s*clearInterval\\(\\s*timer\\s*\\)",
   "hint": "ヒント：if (count >= 5) { clearInterval(timer); } と書きます。1000 は1秒（1000ミリ秒）という意味です。",
   "steps": [
    "まず実行して、数字が増え続けることを確認する",
    "コメントの場所に止める処理を追加する",
    "実行して5で止まるか確認する",
    "間隔を 500 に変えて速さの違いを見る"
   ],
   "quiz": {
    "q": "setInterval の間隔 1000 は何秒？",
    "options": [
     "1秒",
     "0.1秒",
     "10秒"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」応用",
   "fun": "自由チャレンジ：「タイマー」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-23",
   "num": 23,
   "chapter": "章4 JavaScript応用",
   "title": "クイズ作り",
   "guide": "ナビ「クイズアプリは、問題・選択肢・正解判定の組み合わせです。選んだ答えと正解を === で比べれば、正解かどうかが分かるのです。」",
   "mission": "ミッション：正解判定が「富士山」で正解になるように、answer と比べる文字を書き換えよう",
   "chips": [
    "クイズ",
    "=== ",
    "判定",
    "選択肢"
   ],
   "file": "index.html",
   "code": "<h1>日本一高い山は？</h1>\n<button onclick=\"check('富士山')\">富士山</button>\n<button onclick=\"check('北岳')\">北岳</button>\n<button onclick=\"check('槍ヶ岳')\">槍ヶ岳</button>\n<p id='msg'></p>\n<script>\n  function check(answer) {\n    if (answer === '') {\n      msg.textContent = '正解！';\n    } else {\n      msg.textContent = '残念、もう一度考えてみよう';\n    }\n  }\n</script>",
   "check": "answer\\s*===\\s*['\"]富士山['\"]",
   "hint": "ヒント：answer === '' の空っぽの引用符の中に 富士山 と書きます。",
   "steps": [
    "まず実行して、どれを選んでも残念になることを確認する",
    "正解の文字を書き込む",
    "実行して富士山で正解になるか確認する",
    "自分のクイズ問題に作り替えてみる"
   ],
   "quiz": {
    "q": "2つの値が等しいか比べる記号はどれ？",
    "options": [
     "=",
     "===",
     "=>"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」応用",
   "fun": "自由チャレンジ：「クイズ作り」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-24",
   "num": 24,
   "chapter": "章4 JavaScript応用",
   "title": "ミニゲーム",
   "guide": "ナビ「章4の仕上げはクリックゲームです。ボタンを押すたびにスコアが増える仕組みは、変数と onclick の組み合わせ。増える量を変えれば、ゲームのバランスも変えられるのです。」",
   "mission": "ミッション：1回のクリックでスコアが10点増えるように、score の増やし方を書き換えよう",
   "chips": [
    "ゲーム",
    "スコア",
    "onclick",
    "変数"
   ],
   "file": "index.html",
   "code": "<h1>クリックゲーム</h1>\n<p>スコア：<span id='scoreText'>0</span> 点</p>\n<button id='btn' style='font-size:20px;padding:16px 32px'>ここを連打！</button>\n<script>\n  let score = 0;\n  btn.onclick = () => {\n    score = score + 1;\n    scoreText.textContent = score;\n  };\n</script>",
   "check": "score\\s*=\\s*score\\s*\\+\\s*10\\b",
   "hint": "ヒント：score = score + 1; の 1 を 10 に変えます。",
   "steps": [
    "まず実行して、1点ずつ増えることを確認する",
    "増える量を10に変える",
    "実行して10点ずつ増えるか確認する",
    "100点を超えたらメッセージを出す工夫を考えてみる"
   ],
   "quiz": {
    "q": "score を1増やす書き方はどれ？",
    "options": [
     "score + 1 = score;",
     "1 + score;",
     "score = score + 1;"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」応用",
   "fun": "自由チャレンジ：「ミニゲーム」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-25",
   "num": 25,
   "chapter": "章5 作品づくり",
   "title": "計算機",
   "guide": "ナビ「章5は作品づくりです。まずは計算機。入力欄から数字を取り出して、Number() で数値に変えてから計算するのがポイント。文字のまま足すと、くっついてしまうから注意です。」",
   "mission": "ミッション：「引く」ボタンでも計算できるように、a - b の計算を書こう",
   "chips": [
    "計算機",
    "Number",
    "入力",
    "四則演算"
   ],
   "file": "index.html",
   "code": "<h1>かんたん計算機</h1>\n<input id='aInput' type='number' value='12'>\n<input id='bInput' type='number' value='5'>\n<button id='addBtn'>足す</button>\n<button id='subBtn'>引く</button>\n<p id='result'></p>\n<script>\n  addBtn.onclick = () => {\n    let a = Number(aInput.value);\n    let b = Number(bInput.value);\n    result.textContent = '答え：' + (a + b);\n  };\n  subBtn.onclick = () => {\n    let a = Number(aInput.value);\n    let b = Number(bInput.value);\n    result.textContent = '答え：' + (a + b);\n  };\n</script>",
   "check": "a\\s*-\\s*b",
   "hint": "ヒント：「引く」ボタン側の (a + b) を (a - b) に変えます。足す側はそのまま残しましょう。",
   "steps": [
    "まず実行して、両方のボタンで同じ答えになることを確認する",
    "引く側の計算を a - b に変える",
    "実行して 12 - 5 = 7 になるか確認する",
    "掛けるボタンも自分で足してみる"
   ],
   "quiz": {
    "q": "入力された文字を数値に変えるのはどれ？",
    "options": [
     "Number()",
     "String()",
     "Boolean()"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報デザイン」作品制作",
   "fun": "自由チャレンジ：「計算機」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-26",
   "num": 26,
   "chapter": "章5 作品づくり",
   "title": "ToDoリスト",
   "guide": "ナビ「ToDoリストは、項目を追加して、終わったら消せるのが便利ですね。要素を消すには remove() を使います。クリックした項目そのものを消す書き方を覚えよう。」",
   "mission": "ミッション：項目をクリックしたら消えるように、li の onclick で this.remove() を呼ぶ処理を追加しましょう",
   "chips": [
    "ToDo",
    "remove",
    "createElement",
    "追加"
   ],
   "file": "index.html",
   "code": "<h1>やることリスト</h1>\n<input id='todoInput' placeholder='やることを入力'>\n<button id='addBtn'>追加</button>\n<ul id='list'></ul>\n<script>\n  addBtn.onclick = () => {\n    let li = document.createElement('li');\n    li.textContent = todoInput.value;\n    li.style.cursor = 'pointer';\n    // ここに、クリックで消える処理を追加しよう\n    list.appendChild(li);\n    todoInput.value = '';\n  };\n</script>",
   "check": "li\\.onclick\\s*=\\s*function\\s*\\(\\s*\\)\\s*\\{\\s*this\\.remove\\(\\s*\\)",
   "hint": "ヒント：li.onclick = function() { this.remove(); }; と書きます。this は「クリックされた項目自身」という意味です。",
   "steps": [
    "まず実行して、項目を追加してみる",
    "コメントの場所にクリックで消える処理を追加する",
    "実行して、項目をクリックすると消えるか確認する",
    "「クリックで削除」の説明文も足してみる"
   ],
   "quiz": {
    "q": "新しい要素を作るのはどれ？",
    "options": [
     "document.make()",
     "document.createElement()",
     "new Element()"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報デザイン」作品制作",
   "fun": "自由チャレンジ：「ToDoリスト」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-27",
   "num": 27,
   "chapter": "章5 作品づくり",
   "title": "じゃんけんゲーム",
   "guide": "ナビ「じゃんけんは、勝ち負けの条件をどう書くかが勝負です。『自分がグーで、相手がチョキ』のように、2つの条件を &&（かつ）でつなぐのです。」",
   "mission": "ミッション：自分がグーで相手がチョキのとき「勝ち！」になる条件を書こう",
   "chips": [
    "じゃんけん",
    "&&",
    "条件",
    "ランダム"
   ],
   "file": "index.html",
   "code": "<h1>じゃんけん</h1>\n<button onclick=\"play('グー')\">グー</button>\n<button onclick=\"play('チョキ')\">チョキ</button>\n<button onclick=\"play('パー')\">パー</button>\n<p id='msg'></p>\n<script>\n  function play(player) {\n    let hands = ['グー', 'チョキ', 'パー'];\n    let cpu = hands[Math.floor(Math.random() * 3)];\n    let result = '負け…';\n    if (player === cpu) {\n      result = 'あいこ';\n    } else if (false) {\n      result = '勝ち！';\n    }\n    msg.textContent = 'あなた：' + player + '／相手：' + cpu + ' → ' + result;\n  }\n</script>",
   "check": "player\\s*===\\s*['\"]グー['\"]\\s*&&\\s*cpu\\s*===\\s*['\"]チョキ['\"]",
   "hint": "ヒント：else if (false) の false を player === 'グー' && cpu === 'チョキ' に変えます。ほかの勝ちパターンも足すと完成度が上がります。",
   "steps": [
    "まず実行して、勝てないことを確認する",
    "勝ちの条件を1つ書く",
    "実行して、グーでチョキに勝てるか何回か試す",
    "チョキ→パー、パー→グーの勝ち条件も || で足してみる"
   ],
   "quiz": {
    "q": "「AかつB」という条件を書く記号はどれ？",
    "options": [
     "||",
     "!=",
     "&&"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報デザイン」作品制作",
   "fun": "自由チャレンジ：「じゃんけんゲーム」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-28",
   "num": 28,
   "chapter": "章5 作品づくり",
   "title": "タイピングゲーム",
   "guide": "ナビ「タイピングゲームは、お題の単語と入力を比べるだけでも作れます。単語の配列を増やすほど、ゲームらしくなるのです。まずは単語を増やしてみましょう。」",
   "mission": "ミッション：単語の配列に 'school' を追加して、お題の種類を増やそう",
   "chips": [
    "タイピング",
    "配列",
    "比較",
    "ゲーム"
   ],
   "file": "index.html",
   "code": "<h1>タイピングゲーム</h1>\n<p>お題：<span id='word' style='font-size:28px'></span></p>\n<input id='typeInput' placeholder='ここに入力'>\n<p id='msg'></p>\n<script>\n  let words = ['code', 'cat', 'music'];\n  let current = words[Math.floor(Math.random() * words.length)];\n  word.textContent = current;\n  typeInput.oninput = () => {\n    if (typeInput.value === current) {\n      msg.textContent = '正解！';\n    } else {\n      msg.textContent = '';\n    }\n  };\n</script>",
   "check": "words\\s*=\\s*\\[[^\\]]*['\"]school['\"]",
   "hint": "ヒント：words の配列の中に , 'school' を足します。words.length が自動で増えるので、選ぶ側はそのままで大丈夫です。",
   "steps": [
    "まず実行して、お題を入力してみる",
    "配列に 'school' を追加する",
    "実行を繰り返して school が出るか確認する",
    "自分の好きな英単語も足してみる"
   ],
   "quiz": {
    "q": "入力が変わるたびに処理を実行するのはどれ？",
    "options": [
     "oninput",
     "onclick",
     "onload"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報デザイン」作品制作",
   "fun": "自由チャレンジ：「タイピングゲーム」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-29",
   "num": 29,
   "chapter": "章5 作品づくり",
   "title": "クラス紹介サイト",
   "guide": "ナビ「本物のサイトみたいに、メニューから各コーナーへ飛べるようにしましょう。リンクの href に #名前 と書いて、飛び先に id='名前' を付けると、ページ内ジャンプができます。」",
   "mission": "ミッション：「行事」のコーナーに id='events' を付けて、メニューから飛べるようにしましょう",
   "chips": [
    "ページ内リンク",
    "id",
    "セクション",
    "ナビゲーション"
   ],
   "file": "index.html",
   "code": "<style>\n  section { padding: 24px; margin: 12px 0; background: #f5f9ff; border-radius: 12px; }\n</style>\n<h1>1年A組 紹介サイト</h1>\n<nav>\n  <a href='#about'>クラスについて</a> ／\n  <a href='#events'>行事</a>\n</nav>\n<section id='about'>\n  <h2>クラスについて</h2>\n  <p>元気な35人のクラスです。</p>\n</section>\n<section>\n  <h2>行事</h2>\n  <p>体育祭では大縄跳びで優勝しました。</p>\n</section>",
   "check": "<section\\s+id=[\"']events[\"']",
   "hint": "ヒント：2つ目の <section> を <section id='events'> に変えます。メニューの href='#events' と名前をそろえるのがポイントです。",
   "steps": [
    "まず実行して、「行事」リンクを押してみる",
    "行事の section に id を付ける",
    "実行して、リンクで飛べるか確認する",
    "「先生紹介」のコーナーも自分で足してみる"
   ],
   "quiz": {
    "q": "ページ内リンクの href の書き方はどれ？",
    "options": [
     "href='events'",
     "href='#events'",
     "href='@events'"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報デザイン」作品制作",
   "fun": "自由チャレンジ：「クラス紹介サイト」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-30",
   "num": 30,
   "chapter": "章5 作品づくり",
   "title": "作品発表",
   "guide": "ナビ「最後は作品発表のページです。作った作品の紹介に加えて、『工夫した点』を書くと、見る人に良さが伝わるのです。プログラミングは、作ることと伝えることの両方が大事です。」",
   "mission": "ミッション：「工夫した点」という見出しのセクションを追加して、自分の工夫を1文書こう",
   "chips": [
    "作品発表",
    "工夫した点",
    "プレゼン",
    "まとめ"
   ],
   "file": "index.html",
   "code": "<style>\n  .work { background: #fffdf5; border: 2px solid #f0d060; border-radius: 16px; padding: 24px; max-width: 520px; }\n  h1 { color: #b8860b; }\n</style>\n<div class='work'>\n  <h1>わたしの作品：クリックゲーム</h1>\n  <p>ボタンを連打してスコアを競うゲームを作りました。</p>\n  <!-- ここに工夫した点のセクションを追加しよう -->\n</div>",
   "check": "<h2>\\s*工夫した点\\s*</h2>\\s*<p>[^<]{4,}</p>",
   "hint": "ヒント：<h2>工夫した点</h2> の下に <p>〜</p> で工夫を書きます。たとえば「1回で10点入るようにして、爽快感を出しました」など。",
   "steps": [
    "まず実行して、発表ページの見た目を確認する",
    "工夫した点の見出しと文を追加する",
    "作品名と紹介文を自分の作品に書き換える",
    "色や余白を調整して仕上げる"
   ],
   "quiz": {
    "q": "作品発表で見る人に伝わりやすいのはどれ？",
    "options": [
     "コードを全部貼るだけ",
     "何も書かない",
     "工夫した点を言葉で説明する"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報デザイン」作品制作",
   "fun": "自由チャレンジ：「作品発表」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-31",
   "num": 31,
   "chapter": "章6 データとAPI風の扱い",
   "title": "JSON風データを読む",
   "guide": "ナビ「本物のWebアプリは、サーバーからデータを受け取って表示しています。そのデータの形が JSON です。ここでは通信なしで、配列とオブジェクトの組み合わせとしてデータを扱ってみましょう。」",
   "mission": "ミッション：本のデータ配列に { title: '海の図鑑', price: 1200 } を追加しましょう",
   "chips": [
    "JSON",
    "データ",
    "配列",
    "オブジェクト"
   ],
   "file": "index.html",
   "code": "<h1>図書室のおすすめ本</h1>\n<ul id='list'></ul>\n<script>\n  let books = [\n    { title: '星空の図鑑', price: 1500 },\n    { title: '山の生き物', price: 980 }\n  ];\n  list.innerHTML = books.map(b => '<li>' + b.title + '（' + b.price + '円）</li>').join('');\n</script>",
   "check": "\\{\\s*title:\\s*['\"]海の図鑑['\"]\\s*,\\s*price:\\s*1200\\s*\\}",
   "hint": "ヒント：2冊目のデータの後ろにカンマを付けて、{ title: '海の図鑑', price: 1200 } を足します。カンマ忘れが一番多いミスです。",
   "steps": [
    "まず実行して、2冊が表示されることを確認する",
    "データ配列に3冊目を追加する",
    "実行して3冊表示されるか確認する",
    "自分の好きな本のデータも足してみる"
   ],
   "quiz": {
    "q": "JSON風データで、本1冊分の情報はどの形で表す？",
    "options": [
     "{ title: '...', price: 100 } のようなオブジェクト",
     "文字列だけ",
     "数字だけ"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「JSON風データを読む」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-32",
   "num": 32,
   "chapter": "章6 データとAPI風の扱い",
   "title": "データを一覧表示する",
   "guide": "ナビ「データが増えても、map を使えば一気にHTMLに変えられます。map は『配列の1つ1つを別の形に変換する』道具。変換したものを join でつなげて表示するのが定番です。」",
   "mission": "ミッション：部活動データを map で li タグに変換して一覧表示しよう（map の中身を完成させる）",
   "chips": [
    "map",
    "join",
    "innerHTML",
    "一覧表示"
   ],
   "file": "index.html",
   "code": "<h1>部活動一覧</h1>\n<ul id='list'></ul>\n<script>\n  let clubs = ['サッカー部', '吹奏楽部', '美術部', '科学部'];\n  list.innerHTML = clubs.map(club => '').join('');\n</script>",
   "check": "clubs\\.map\\(\\s*club\\s*=>\\s*['\"]<li>['\"]\\s*\\+\\s*club\\s*\\+\\s*['\"]</li>['\"]\\s*\\)",
   "hint": "ヒント：map(club => '<li>' + club + '</li>') の形です。空っぽの引用符の部分を置き換えます。",
   "steps": [
    "まず実行して、何も表示されないことを確認する",
    "map の中身を li タグの形に書き換える",
    "実行して4つの部活が並ぶか確認する",
    "clubs に部活を1つ足して、自動で増えるか試す"
   ],
   "quiz": {
    "q": "map は何をする道具？",
    "options": [
     "配列を並べ替える",
     "配列の各要素を別の形に変換する",
     "配列を削除する"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「データを一覧表示する」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-33",
   "num": 33,
   "chapter": "章6 データとAPI風の扱い",
   "title": "キーワード検索",
   "guide": "ナビ「検索機能は filter の出番です。filter は、条件に合うものだけを残す道具。includes を使えば『文字が含まれているか』で絞り込めるのです。」",
   "mission": "ミッション：入力したキーワードを含む本だけを表示するように、filter の条件を完成させよう",
   "chips": [
    "filter",
    "includes",
    "検索",
    "絞り込み"
   ],
   "file": "index.html",
   "code": "<h1>本の検索</h1>\n<input id='keyword' placeholder='キーワードを入力'>\n<button id='btn'>検索</button>\n<ul id='list'></ul>\n<script>\n  let books = ['星空の図鑑', '海の図鑑', '山の生き物', '星の物語'];\n  function show(items) {\n    list.innerHTML = items.map(b => '<li>' + b + '</li>').join('');\n  }\n  show(books);\n  btn.onclick = () => {\n    let word = keyword.value;\n    let result = books.filter(b => true);\n    show(result);\n  };\n</script>",
   "check": "books\\.filter\\(\\s*b\\s*=>\\s*b\\.includes\\(\\s*word\\s*\\)\\s*\\)",
   "hint": "ヒント：filter(b => true) の true を b.includes(word) に変えます。「星」で検索すると2冊残るはずです。",
   "steps": [
    "まず実行して、検索しても全部出ることを確認する",
    "filter の条件を書き換える",
    "「星」と入力して検索し、2冊になるか確認する",
    "空っぽで検索するとどうなるか試す"
   ],
   "quiz": {
    "q": "条件に合う要素だけを残すのはどれ？",
    "options": [
     "map",
     "join",
     "filter"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「キーワード検索」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-34",
   "num": 34,
   "chapter": "章6 データとAPI風の扱い",
   "title": "並べ替え表示",
   "guide": "ナビ「値段の安い順、みたいな並べ替えは sort でできます。数字の並べ替えでは、(a, b) => a.price - b.price のように『比べ方』を教えるのがポイントです。」",
   "mission": "ミッション：本を値段の安い順に並べ替えて表示しよう（sort の比べ方を書く）",
   "chips": [
    "sort",
    "並べ替え",
    "比較",
    "昇順"
   ],
   "file": "index.html",
   "code": "<h1>本を安い順に</h1>\n<ul id='list'></ul>\n<script>\n  let books = [\n    { title: '星空の図鑑', price: 1500 },\n    { title: '山の生き物', price: 980 },\n    { title: '海の図鑑', price: 1200 }\n  ];\n  let sorted = [...books].sort((a, b) => 0);\n  list.innerHTML = sorted.map(b => '<li>' + b.title + '（' + b.price + '円）</li>').join('');\n</script>",
   "check": "sort\\(\\s*\\(\\s*a\\s*,\\s*b\\s*\\)\\s*=>\\s*a\\.price\\s*-\\s*b\\.price\\s*\\)",
   "hint": "ヒント：sort((a, b) => a.price - b.price) と書きます。b.price - a.price にすると高い順になります。",
   "steps": [
    "まず実行して、元の順番のままなのを確認する",
    "sort の比べ方を書き換える",
    "実行して安い順になったか確認する",
    "高い順にも変えてみる"
   ],
   "quiz": {
    "q": "数字を小さい順に並べ替える比べ方はどれ？",
    "options": [
     "(a, b) => a - b",
     "(a, b) => a + b",
     "(a, b) => a * b"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「並べ替え表示」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-35",
   "num": 35,
   "chapter": "章6 データとAPI風の扱い",
   "title": "カテゴリで絞り込む",
   "guide": "ナビ「プルダウンでカテゴリを選んで絞り込むのは、買い物サイトでもよく見る仕組みです。select の value を読み取って、filter と組み合わせるのです。」",
   "mission": "ミッション：「スポーツ」を選んだとき、スポーツの部活だけが表示される条件を完成させよう",
   "chips": [
    "select",
    "onchange",
    "カテゴリ",
    "filter"
   ],
   "file": "index.html",
   "code": "<h1>部活動を探す</h1>\n<select id='category'>\n  <option value='すべて'>すべて</option>\n  <option value='スポーツ'>スポーツ</option>\n  <option value='文化'>文化</option>\n</select>\n<ul id='list'></ul>\n<script>\n  let clubs = [\n    { name: 'サッカー部', category: 'スポーツ' },\n    { name: '吹奏楽部', category: '文化' },\n    { name: '陸上部', category: 'スポーツ' },\n    { name: '美術部', category: '文化' }\n  ];\n  function show() {\n    let selected = category.value;\n    let result = clubs.filter(c => selected === 'すべて' || false);\n    list.innerHTML = result.map(c => '<li>' + c.name + '</li>').join('');\n  }\n  category.onchange = show;\n  show();\n</script>",
   "check": "selected\\s*===\\s*['\"]すべて['\"]\\s*\\|\\|\\s*c\\.category\\s*===\\s*selected",
   "hint": "ヒント：false の部分を c.category === selected に変えます。「すべて」のときは全件、それ以外はカテゴリが一致するものだけ残ります。",
   "steps": [
    "まず実行して、「スポーツ」を選んでも出ないことを確認する",
    "filter の条件を完成させる",
    "実行してカテゴリごとに絞り込めるか確認する",
    "部活データを1つ足してみる"
   ],
   "quiz": {
    "q": "プルダウンの選択が変わったときに処理するのはどれ？",
    "options": [
     "onclick",
     "onchange",
     "oninput"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「カテゴリで絞り込む」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-36",
   "num": 36,
   "chapter": "章6 データとAPI風の扱い",
   "title": "合計を計算する",
   "guide": "ナビ「合計金額みたいに、配列の値を1つにまとめるのは reduce の仕事です。『これまでの合計』に1つずつ足していくイメージですね。買い物かごの合計表示に使えます。」",
   "mission": "ミッション：reduce を使って、本の値段の合計を計算して表示しましょう",
   "chips": [
    "reduce",
    "合計",
    "集計",
    "買い物かご"
   ],
   "file": "index.html",
   "code": "<h1>買い物かご</h1>\n<ul id='list'></ul>\n<p id='total'></p>\n<script>\n  let books = [\n    { title: '星空の図鑑', price: 1500 },\n    { title: '山の生き物', price: 980 },\n    { title: '海の図鑑', price: 1200 }\n  ];\n  list.innerHTML = books.map(b => '<li>' + b.title + '（' + b.price + '円）</li>').join('');\n  let sum = 0;\n  total.textContent = '合計：' + sum + '円';\n</script>",
   "check": "books\\.reduce\\(\\s*\\(\\s*sum\\s*,\\s*b\\s*\\)\\s*=>\\s*sum\\s*\\+\\s*b\\.price\\s*,\\s*0\\s*\\)",
   "hint": "ヒント：let sum = books.reduce((sum, b) => sum + b.price, 0); と書きます。最後の 0 は合計のスタート値です。",
   "steps": [
    "まず実行して、合計が0円なのを確認する",
    "sum の行を reduce の計算に書き換える",
    "実行して合計が3680円になるか確認する",
    "本を1冊足して合計が変わるか試す"
   ],
   "quiz": {
    "q": "配列の値を1つにまとめるのはどれ？",
    "options": [
     "filter",
     "slice",
     "reduce"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「合計を計算する」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-37",
   "num": 37,
   "chapter": "章6 データとAPI風の扱い",
   "title": "もっと見るボタン",
   "guide": "ナビ「一覧が長いときは、最初は少しだけ見せて『もっと見る』で増やすのが親切ですね。slice で配列の一部を取り出して、表示する件数を管理するのです。」",
   "mission": "ミッション：slice(0, visible) を使って、表示件数ぶんだけ項目を表示しましょう",
   "chips": [
    "slice",
    "もっと見る",
    "件数管理",
    "一覧"
   ],
   "file": "index.html",
   "code": "<h1>お知らせ一覧</h1>\n<ul id='list'></ul>\n<button id='moreBtn'>もっと見る</button>\n<script>\n  let news = ['体育祭のお知らせ', '図書室の新着', '合唱コンクール', '修学旅行のしおり', '部活動体験', '文化祭の準備'];\n  let visible = 3;\n  function show() {\n    list.innerHTML = news.map(n => '<li>' + n + '</li>').join('');\n  }\n  moreBtn.onclick = () => {\n    visible = visible + 3;\n    show();\n  };\n  show();\n</script>",
   "check": "news\\.slice\\(\\s*0\\s*,\\s*visible\\s*\\)\\.map",
   "hint": "ヒント：news.map の部分を news.slice(0, visible).map に変えます。最初は3件、ボタンを押すと6件表示されます。",
   "steps": [
    "まず実行して、最初から全部出ることを確認する",
    "slice を使って表示件数を絞る",
    "実行して最初は3件、「もっと見る」で増えるか確認する",
    "visible の初期値を2に変えてみる"
   ],
   "quiz": {
    "q": "配列の一部を取り出すのはどれ？",
    "options": [
     "slice",
     "splice-all",
     "join"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「もっと見るボタン」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-38",
   "num": 38,
   "chapter": "章6 データとAPI風の扱い",
   "title": "お気に入りボタン",
   "guide": "ナビ「ハートを押すと色が付く『お気に入り』は、classList.toggle で作れます。クラスを付けたり外したりするだけで、見た目が切り替わるのです。CSSとJavaScriptの連携ですね。」",
   "mission": "ミッション：ボタンを押すと fav クラスが付いたり外れたりするように、classList.toggle を書こう",
   "chips": [
    "classList",
    "toggle",
    "お気に入り",
    "状態"
   ],
   "file": "index.html",
   "code": "<style>\n  .fav-btn { font-size: 24px; background: none; border: none; cursor: pointer; color: #cccccc; }\n  .fav-btn.fav { color: #e91e63; }\n</style>\n<h1>おすすめの本</h1>\n<p>『星空の図鑑』 <button id='favBtn' class='fav-btn'>♥</button></p>\n<script>\n  favBtn.onclick = () => {\n    // ここで fav クラスを切り替えよう\n  };\n</script>",
   "check": "favBtn\\.classList\\.toggle\\(\\s*['\"]fav['\"]\\s*\\)",
   "hint": "ヒント：favBtn.classList.toggle('fav'); と書きます。CSS側の .fav-btn.fav が、クラスが付いたときの色を決めています。",
   "steps": [
    "まず実行して、ハートが灰色なのを確認する",
    "toggle の行を追加する",
    "実行して、押すたびに色が切り替わるか確認する",
    "星（★）のボタンも自分で足してみる"
   ],
   "quiz": {
    "q": "クラスを付けたり外したり切り替えるのはどれ？",
    "options": [
     "classList.change()",
     "classList.toggle()",
     "classList.switch()"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「お気に入りボタン」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-39",
   "num": 39,
   "chapter": "章6 データとAPI風の扱い",
   "title": "フォームの入力チェック",
   "guide": "ナビ「名前が空っぽのまま送信されたら困るですね。送信前に『入力されているか』をチェックして、ダメならメッセージを出すのがフォーム検証です。本物のサイトでも必ずやっていることです。」",
   "mission": "ミッション：名前が空っぽのとき「名前を入力してください」と表示する if 文を完成させよう",
   "chips": [
    "フォーム",
    "検証",
    "空チェック",
    "trim"
   ],
   "file": "index.html",
   "code": "<h1>参加申し込み</h1>\n<input id='nameInput' placeholder='名前を入力'>\n<button id='btn'>申し込む</button>\n<p id='msg'></p>\n<script>\n  btn.onclick = () => {\n    let name = nameInput.value.trim();\n    if (false) {\n      msg.textContent = '名前を入力してください';\n      msg.style.color = 'red';\n    } else {\n      msg.textContent = name + 'さん、申し込みを受け付けました';\n      msg.style.color = 'green';\n    }\n  };\n</script>",
   "check": "if\\s*\\(\\s*name\\s*===\\s*['\"]['\"]\\s*\\)",
   "hint": "ヒント：if (false) の false を name === '' に変えます。trim() は前後の空白を取り除くので、スペースだけの入力も空っぽ扱いになります。",
   "steps": [
    "まず実行して、空っぽでも申し込めてしまうことを確認する",
    "if の条件を書き換える",
    "実行して、空っぽで警告、名前入りで受付になるか確認する",
    "スペースだけ入れた場合も試す"
   ],
   "quiz": {
    "q": "文字列の前後の空白を取り除くのはどれ？",
    "options": [
     "cut()",
     "clean()",
     "trim()"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「フォームの入力チェック」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-40",
   "num": 40,
   "chapter": "章6 データとAPI風の扱い",
   "title": "データを表で表示する",
   "guide": "ナビ「章6の仕上げに、データを表（table）で表示しましょう。管理画面みたいな一覧はこの形が多いです。データが増えても、map が行を自動で作ってくれるのです。」",
   "mission": "ミッション：生徒データを表の行に変換する map の中身を完成させよう（名前と点数の td を作る）",
   "chips": [
    "table",
    "map",
    "データ表示",
    "管理画面風"
   ],
   "file": "index.html",
   "code": "<h1>小テスト結果</h1>\n<table border='1'>\n  <thead><tr><th>名前</th><th>点数</th></tr></thead>\n  <tbody id='body'></tbody>\n</table>\n<script>\n  let students = [\n    { name: 'さくら', score: 92 },\n    { name: 'たろう', score: 78 },\n    { name: 'はな', score: 85 }\n  ];\n  body.innerHTML = students.map(s => '').join('');\n</script>",
   "check": "students\\.map\\(\\s*s\\s*=>\\s*['\"]<tr><td>['\"]\\s*\\+\\s*s\\.name\\s*\\+\\s*['\"]</td><td>['\"]\\s*\\+\\s*s\\.score\\s*\\+\\s*['\"]</td></tr>['\"]\\s*\\)",
   "hint": "ヒント：map(s => '<tr><td>' + s.name + '</td><td>' + s.score + '</td></tr>') の形です。",
   "steps": [
    "まず実行して、表が空っぽなのを確認する",
    "map の中身を表の行の形に書き換える",
    "実行して3人分が表示されるか確認する",
    "生徒データを1人足して自動で増えるか試す"
   ],
   "quiz": {
    "q": "表の本体部分を表すタグはどれ？",
    "options": [
     "<tbody>",
     "<thead>",
     "<tfoot>"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」",
   "fun": "自由チャレンジ：「データを表で表示する」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-41",
   "num": 41,
   "chapter": "章7 本格作品づくり",
   "title": "タブで画面を切り替える",
   "guide": "ナビ「本格的な作品では、タブで画面を切り替えることが多いです。仕組みはシンプルで、見せたい画面だけ display: block、ほかは display: none にするだけです。」",
   "mission": "ミッション：「作品」タブを押したら works 画面が表示されるように、showTab の中身を完成させよう",
   "chips": [
    "タブ",
    "display",
    "画面切替",
    "SPA風"
   ],
   "file": "index.html",
   "code": "<style>\n  .screen { display: none; padding: 20px; background: #f5f9ff; border-radius: 12px; }\n  .screen.active { display: block; }\n  button { padding: 10px 20px; margin-right: 8px; }\n</style>\n<h1>マイページ</h1>\n<button onclick=\"showTab('home')\">ホーム</button>\n<button onclick=\"showTab('works')\">作品</button>\n<div id='home' class='screen active'><h2>ホーム</h2><p>ようこそ！</p></div>\n<div id='works' class='screen'><h2>作品</h2><p>クリックゲームを作りました。</p></div>\n<script>\n  function showTab(id) {\n    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));\n    // ここで、選ばれた画面に active を付けよう\n  }\n</script>",
   "check": "document\\.getElementById\\(\\s*id\\s*\\)\\.classList\\.add\\(\\s*['\"]active['\"]\\s*\\)",
   "hint": "ヒント：document.getElementById(id).classList.add('active'); と書きます。まず全部消してから、選ばれた1つだけ付け直すのがコツです。",
   "steps": [
    "まず実行して、タブを押すと画面が消えることを確認する",
    "コメントの場所に active を付ける行を追加する",
    "実行してタブで切り替わるか確認する",
    "「プロフィール」タブも自分で足してみる"
   ],
   "quiz": {
    "q": "要素を非表示にするCSSはどれ？",
    "options": [
     "display: hidden;",
     "display: none;",
     "visible: off;"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「タブで画面を切り替える」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-42",
   "num": 42,
   "chapter": "章7 本格作品づくり",
   "title": "データを保存する",
   "guide": "ナビ「ページを閉じたら消えてしまうのは不便だですね。localStorage を使うと、ブラウザの中にデータを保存できます。保存は setItem、取り出しは getItem です。」",
   "mission": "ミッション：入力した名前を localStorage に 'myName' というキーで保存しましょう",
   "chips": [
    "localStorage",
    "setItem",
    "保存",
    "キー"
   ],
   "file": "index.html",
   "code": "<h1>名前を覚えるアプリ</h1>\n<input id='nameInput' placeholder='名前を入力'>\n<button id='saveBtn'>保存する</button>\n<p id='msg'></p>\n<script>\n  saveBtn.onclick = () => {\n    // ここで名前を保存しよう\n    msg.textContent = '保存しました';\n  };\n</script>",
   "check": "localStorage\\.setItem\\(\\s*['\"]myName['\"]\\s*,\\s*nameInput\\.value\\s*\\)",
   "hint": "ヒント：localStorage.setItem('myName', nameInput.value); と書きます。キー（名前札）と値をセットで保存します。",
   "steps": [
    "まず実行して、名前を入れて保存を押してみる",
    "コメントの場所に setItem の行を追加する",
    "実行して保存できるか確認する",
    "次のレッスンで読み出しに挑戦する"
   ],
   "quiz": {
    "q": "localStorage に保存するメソッドはどれ？",
    "options": [
     "saveItem()",
     "putItem()",
     "setItem()"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「データを保存する」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-43",
   "num": 43,
   "chapter": "章7 本格作品づくり",
   "title": "保存したデータを読み出す",
   "guide": "ナビ「保存したデータは getItem で取り出せます。ページを開いたときに読み出せば、『前回の続き』が作れるのです。保存されていないときは null が返ることも覚えておこう。」",
   "mission": "ミッション：ページを開いたときに localStorage から 'myName' を読み出して表示しましょう",
   "chips": [
    "getItem",
    "読み出し",
    "null",
    "復元"
   ],
   "file": "index.html",
   "code": "<h1>おかえりなさい</h1>\n<p id='msg'>はじめまして</p>\n<input id='nameInput' placeholder='名前を入力'>\n<button id='saveBtn'>保存する</button>\n<script>\n  let saved = null;\n  if (saved) {\n    msg.textContent = 'おかえりなさい、' + saved + 'さん！';\n  }\n  saveBtn.onclick = () => {\n    localStorage.setItem('myName', nameInput.value);\n    msg.textContent = '保存しました。ページを開き直してみてね';\n  };\n</script>",
   "check": "let\\s+saved\\s*=\\s*localStorage\\.getItem\\(\\s*['\"]myName['\"]\\s*\\)",
   "hint": "ヒント：let saved = null; の null を localStorage.getItem('myName') に変えます。",
   "steps": [
    "まず実行して、名前を保存する",
    "saved の行を getItem に書き換える",
    "実行し直して、名前が表示されるか確認する",
    "保存前に開いたときの表示も確認する"
   ],
   "quiz": {
    "q": "保存されていないキーを getItem すると何が返る？",
    "options": [
     "null",
     "空文字 ''",
     "エラー"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「保存したデータを読み出す」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-44",
   "num": 44,
   "chapter": "章7 本格作品づくり",
   "title": "メモアプリを完成させる",
   "guide": "ナビ「配列のようなデータは、そのままでは localStorage に保存できないです。JSON.stringify で文字列に変えて保存し、JSON.parse で戻すのです。これで本格的なメモアプリが作れます。」",
   "mission": "ミッション：メモの配列を JSON.stringify で文字列にして保存しましょう",
   "chips": [
    "JSON.stringify",
    "JSON.parse",
    "メモアプリ",
    "保存"
   ],
   "file": "index.html",
   "code": "<h1>メモアプリ</h1>\n<input id='memoInput' placeholder='メモを入力'>\n<button id='addBtn'>追加</button>\n<ul id='list'></ul>\n<script>\n  let memos = JSON.parse(localStorage.getItem('memos') || '[]');\n  function show() {\n    list.innerHTML = memos.map(m => '<li>' + m + '</li>').join('');\n  }\n  addBtn.onclick = () => {\n    memos.push(memoInput.value);\n    // ここでメモ配列を保存しよう\n    memoInput.value = '';\n    show();\n  };\n  show();\n</script>",
   "check": "localStorage\\.setItem\\(\\s*['\"]memos['\"]\\s*,\\s*JSON\\.stringify\\(\\s*memos\\s*\\)\\s*\\)",
   "hint": "ヒント：localStorage.setItem('memos', JSON.stringify(memos)); と書きます。読み出し側はすでに JSON.parse で戻す形になっています。",
   "steps": [
    "まず実行して、メモを追加してみる",
    "コメントの場所に保存の行を追加する",
    "実行し直して、メモが残っているか確認する",
    "メモを消す機能も考えてみる"
   ],
   "quiz": {
    "q": "オブジェクトや配列を文字列に変えるのはどれ？",
    "options": [
     "JSON.parse()",
     "JSON.stringify()",
     "String()"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「メモアプリを完成させる」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-45",
   "num": 45,
   "chapter": "章7 本格作品づくり",
   "title": "画像ギャラリー",
   "guide": "ナビ「写真ギャラリーは、サムネイルを押すと大きな画像が切り替わる仕組みです。img の src を書き換えるだけで実現できるのです。」",
   "mission": "ミッション：ボタンを押すと大きな画像の src が切り替わる処理を完成させよう",
   "chips": [
    "ギャラリー",
    "src",
    "画像切替",
    "サムネイル"
   ],
   "file": "index.html",
   "code": "<h1>学校の風景ギャラリー</h1>\n<img id='mainImg' width='320' alt='大きな画像'>\n<p id='caption'></p>\n<button onclick=\"change('green', '校庭')\">校庭</button>\n<button onclick=\"change('blue', 'プール')\">プール</button>\n<button onclick=\"change('orange', '夕方の校舎')\">校舎</button>\n<script>\n  function makeImage(color) {\n    return 'data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"320\" height=\"200\"><rect width=\"320\" height=\"200\" fill=\"' + color + '\"/></svg>';\n  }\n  function change(color, text) {\n    // ここで画像と説明を切り替えよう\n    caption.textContent = text;\n  }\n  change('green', '校庭');\n</script>",
   "check": "mainImg\\.src\\s*=\\s*makeImage\\(\\s*color\\s*\\)",
   "hint": "ヒント：mainImg.src = makeImage(color); と書きます。makeImage が色から画像データを作ってくれます。",
   "steps": [
    "まず実行して、画像が出ないことを確認する",
    "コメントの場所に src を変える行を追加する",
    "実行してボタンで切り替わるか確認する",
    "色の名前を変えて自分のギャラリーにしてみる"
   ],
   "quiz": {
    "q": "img の画像を切り替えるには何を書き換える？",
    "options": [
     "alt",
     "width",
     "src"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「画像ギャラリー」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-46",
   "num": 46,
   "chapter": "章7 本格作品づくり",
   "title": "ポップアップ（モーダル）",
   "guide": "ナビ「画面の上に重なって出る小窓をモーダルと言います。仕組みはタブ切替と同じで、クラスを付け外しして表示・非表示を切り替えるのです。背景を暗くすると本物らしくなります。」",
   "mission": "ミッション：「開く」ボタンでモーダルに open クラスを付けて表示しましょう",
   "chips": [
    "モーダル",
    "classList.add",
    "ポップアップ",
    "position"
   ],
   "file": "index.html",
   "code": "<style>\n  .modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); }\n  .modal.open { display: block; }\n  .modal-box { background: white; margin: 80px auto; padding: 24px; width: 300px; border-radius: 16px; }\n</style>\n<h1>お知らせ</h1>\n<button id='openBtn'>お知らせを開く</button>\n<div id='modal' class='modal'>\n  <div class='modal-box'>\n    <h2>明日は遠足です</h2>\n    <p>8時に校庭に集合してください。</p>\n    <button id='closeBtn'>閉じる</button>\n  </div>\n</div>\n<script>\n  openBtn.onclick = () => {\n    // ここでモーダルを表示しよう\n  };\n  closeBtn.onclick = () => {\n    modal.classList.remove('open');\n  };\n</script>",
   "check": "modal\\.classList\\.add\\(\\s*['\"]open['\"]\\s*\\)",
   "hint": "ヒント：modal.classList.add('open'); と書きます。閉じる側は remove で、すでに書いてあります。",
   "steps": [
    "まず実行して、「開く」を押しても出ないことを確認する",
    "コメントの場所に add の行を追加する",
    "実行して開く・閉じるができるか確認する",
    "お知らせの内容を自分のものに変えてみる"
   ],
   "quiz": {
    "q": "画面に固定して重ねて表示するCSSはどれ？",
    "options": [
     "position: fixed;",
     "position: center;",
     "float: top;"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「ポップアップ（モーダル）」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-47",
   "num": 47,
   "chapter": "章7 本格作品づくり",
   "title": "アニメーションを付ける",
   "guide": "ナビ「動きがあると作品が生き生きします。transition を書いておくと、大きさや色の変化がなめらかになるのです。マウスを乗せたとき（:hover）に大きくするのが定番です。」",
   "mission": "ミッション：カードにマウスを乗せたら transform: scale(1.1) で少し大きくなるようにしましょう",
   "chips": [
    "transition",
    "transform",
    "hover",
    "アニメーション"
   ],
   "file": "index.html",
   "code": "<style>\n  .card {\n    background: #e8f4ff;\n    padding: 24px;\n    border-radius: 16px;\n    width: 200px;\n    transition: transform 0.3s;\n  }\n  .card:hover {\n    /* ここに大きくなる指定を書こう */\n  }\n</style>\n<div class='card'>\n  <h2>文化祭</h2>\n  <p>マウスを乗せてみてね</p>\n</div>",
   "check": "\\.card:hover\\s*\\{[^}]*transform:\\s*scale\\(\\s*1\\.1\\s*\\)",
   "hint": "ヒント：.card:hover の中に transform: scale(1.1); と書きます。transition が付いているので、なめらかに大きくなります。",
   "steps": [
    "まず実行して、マウスを乗せても変わらないことを確認する",
    "hover の中に transform を書く",
    "実行してなめらかに大きくなるか確認する",
    "scale の数字を変えて変化の大きさを見る"
   ],
   "quiz": {
    "q": "変化をなめらかにするCSSはどれ？",
    "options": [
     "animation-name",
     "transition",
     "transform"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「アニメーションを付ける」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-48",
   "num": 48,
   "chapter": "章7 本格作品づくり",
   "title": "スマホでも見やすくする",
   "guide": "ナビ「スマホとパソコンでは画面の幅が違うですね。@media を使うと、『画面が狭いときだけ』別のCSSを適用できます。これをレスポンシブ対応と言うのです。」",
   "mission": "ミッション：画面幅が600px以下のとき、カードが縦に並ぶように @media の中身を完成させよう",
   "chips": [
    "@media",
    "レスポンシブ",
    "スマホ対応",
    "max-width"
   ],
   "file": "index.html",
   "code": "<style>\n  .row { display: flex; gap: 12px; }\n  .card { background: #f0f7ff; padding: 20px; border-radius: 12px; flex: 1; }\n  @media (max-width: 600px) {\n    /* ここに、狭い画面用の指定を書こう */\n  }\n</style>\n<div class='row'>\n  <div class='card'>お知らせ</div>\n  <div class='card'>時間割</div>\n  <div class='card'>給食</div>\n</div>",
   "check": "@media\\s*\\(\\s*max-width:\\s*600px\\s*\\)\\s*\\{[^}]*\\.row\\s*\\{[^}]*flex-direction:\\s*column",
   "hint": "ヒント：@media の中に .row { flex-direction: column; } と書きます。横並びが縦並びに切り替わります。",
   "steps": [
    "まず実行して、カードが横に並ぶことを確認する",
    "@media の中に縦並びの指定を書く",
    "プレビューの幅を狭くして切り替わるか確認する",
    "600px の数字を変えて切り替わる幅を試す"
   ],
   "quiz": {
    "q": "画面幅に応じてCSSを切り替えるのはどれ？",
    "options": [
     "@screen",
     "@size",
     "@media"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「スマホでも見やすくする」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-49",
   "num": 49,
   "chapter": "章7 本格作品づくり",
   "title": "誰にでも使いやすく仕上げる",
   "guide": "ナビ「作品の仕上げに、誰にでも使いやすい工夫を入れよう。画像の alt、ボタンの aria-label は、読み上げソフトを使う人に内容を伝えるためのものです。プロの現場でも大事にされている考え方です。」",
   "mission": "ミッション：お気に入りボタンに aria-label='お気に入りに追加' を付けて、読み上げでも分かるようにしましょう",
   "chips": [
    "アクセシビリティ",
    "aria-label",
    "alt",
    "仕上げ"
   ],
   "file": "index.html",
   "code": "<h1>おすすめの本</h1>\n<img src='data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"200\" height=\"140\"><rect width=\"200\" height=\"140\" fill=\"%234a90d9\"/></svg>' alt='青い表紙の本のイラスト'>\n<p>『星空の図鑑』 <button id='favBtn' style='font-size:24px;background:none;border:none;cursor:pointer'>♥</button></p>",
   "check": "<button[^>]*aria-label=[\"']お気に入りに追加[\"']",
   "hint": "ヒント：button タグの中に aria-label='お気に入りに追加' を足します。ハートの記号だけでは読み上げで意味が伝わらないためです。",
   "steps": [
    "まず実行して、ハートボタンだけでは意味が伝わりにくいことを考える",
    "button に aria-label を追加する",
    "実行して見た目が変わらないことを確認する",
    "画像の alt が適切かも見直してみる"
   ],
   "quiz": {
    "q": "aria-label は何のために付ける？",
    "options": [
     "読み上げソフトにボタンの意味を伝えるため",
     "見た目を派手にするため",
     "表示を速くするため"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「誰にでも使いやすく仕上げる」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-50",
   "num": 50,
   "chapter": "章7 本格作品づくり",
   "title": "最終作品ポートフォリオ",
   "guide": "ナビ「Webコースの最終レッスンです。これまで作った作品を1つのポートフォリオページにまとめよう。作品一覧・工夫した点・これから作りたいもの、を書けば発表準備は完成です。」",
   "mission": "ミッション：id='works' の作品セクションを追加し、作った作品を2つ以上リストで紹介しましょう",
   "chips": [
    "ポートフォリオ",
    "作品一覧",
    "発表準備",
    "まとめ"
   ],
   "file": "index.html",
   "code": "<style>\n  body { font-family: sans-serif; }\n  section { background: #f5f9ff; border-radius: 16px; padding: 24px; margin: 16px 0; }\n  h1 { color: #2563eb; }\n</style>\n<h1>わたしのポートフォリオ</h1>\n<section id='about'>\n  <h2>自己紹介</h2>\n  <p>WebコースでHTML・CSS・JavaScriptを学びました。</p>\n</section>\n<!-- ここに作品セクションを追加しよう -->\n<section id='future'>\n  <h2>これから作りたいもの</h2>\n  <p>クラスのみんなが使える時間割アプリを作りたいです。</p>\n</section>",
   "check": "<section\\s+id=[\"']works[\"'][\\s\\S]*?<li>[^<]+</li>[\\s\\S]*?<li>[^<]+</li>",
   "hint": "ヒント：<section id='works'><h2>作品一覧</h2><ul><li>クリックゲーム</li><li>おみくじ</li></ul></section> のような形で追加します。",
   "steps": [
    "まず実行して、ポートフォリオの形を確認する",
    "作品セクションと作品リストを追加する",
    "自己紹介と「これから作りたいもの」を自分の言葉に書き換える",
    "色や余白を調整して発表用に仕上げる"
   ],
   "quiz": {
    "q": "ポートフォリオに載せると伝わりやすいものはどれ？",
    "options": [
     "コードの行数だけ",
     "作品と工夫した点",
     "何も載せない"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報デザイン」総合制作",
   "fun": "自由チャレンジ：「最終作品ポートフォリオ」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-51",
   "num": 51,
   "chapter": "章8 ゲーム開発応用",
   "title": "キーボードでキャラクターを動かす",
   "guide": "ナビ「ゲーム章の始まりです。まずは矢印キーでキャラクターを動かそう。キーが押されたら座標を変えて、画面に反映する。これがゲームの基本の動きです。」",
   "mission": "ミッション：ArrowDownキーでも下に動くように、キー判定を追加しましょう",
   "chips": [
    "keydown",
    "座標",
    "イベント",
    "移動"
   ],
   "file": "index.html",
   "code": "<style>\n  #stage{position:relative;width:320px;height:200px;background:#eef6ff;border-radius:12px}\n  #hero{position:absolute;left:20px;top:20px;font-size:32px}\n</style>\n<div id=\"stage\"><div id=\"hero\">🐱</div></div>\n<p>プレビューをクリックしてから矢印キーを押してね</p>\n<script>\n  let x=20, y=20;\n  const hero=document.getElementById('hero');\n  document.addEventListener('keydown', e=>{\n    if(e.key==='ArrowRight') x=x+10;\n    if(e.key==='ArrowLeft') x=x-10;\n    if(e.key==='ArrowUp') y=y-10;\n    // ここに ArrowDown の処理を追加しよう\n    hero.style.left=x+'px';\n    hero.style.top=y+'px';\n  });\n</script>",
   "check": "ArrowDown[\\s\\S]{0,40}y\\s*=\\s*y\\s*\\+\\s*10",
   "hint": "ヒント：if(e.key==='ArrowDown') y=y+10; を追加します。下方向はyが増えます。",
   "steps": [
    "プレビューをクリックして矢印キーで動かす",
    "上下左右の座標の変化を確認する",
    "ArrowDownの判定を追加する",
    "4方向に動くか試す"
   ],
   "quiz": {
    "q": "下方向に動かすとき、y座標はどうなる？",
    "options": [
     "減る",
     "0になる",
     "増える"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「キーボードでキャラクターを動かす」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-52",
   "num": 52,
   "chapter": "章8 ゲーム開発応用",
   "title": "壁で止まる当たり判定",
   "guide": "ナビ「キャラクターが画面の外へ出てしまうのは困るですね。座標に上限と下限を決めて、壁で止まるようにするのが当たり判定の第一歩です。」",
   "mission": "ミッション：右端（xが280より大きい）でも止まるように上限を追加しましょう",
   "chips": [
    "当たり判定",
    "上限",
    "Math.min",
    "範囲"
   ],
   "file": "index.html",
   "code": "<style>\n  #stage{position:relative;width:320px;height:160px;background:#fff7e6;border-radius:12px}\n  #hero{position:absolute;left:20px;top:60px;font-size:32px}\n</style>\n<div id=\"stage\"><div id=\"hero\">🚗</div></div>\n<p>矢印キーで動かして、左端では止まることを確認してね</p>\n<script>\n  let x=20;\n  const hero=document.getElementById('hero');\n  document.addEventListener('keydown', e=>{\n    if(e.key==='ArrowRight') x=x+10;\n    if(e.key==='ArrowLeft') x=x-10;\n    x=Math.max(0,x); // 左の壁\n    // ここに右の壁（上限280）を追加しよう\n    hero.style.left=x+'px';\n  });\n</script>",
   "check": "Math\\.min\\(\\s*280\\s*,\\s*x\\s*\\)",
   "hint": "ヒント：x=Math.min(280,x); と書くと、xは280を超えません。",
   "steps": [
    "右へ進み続けて画面外に出ることを確認する",
    "Math.maxで左の壁を作っている行を読む",
    "Math.minで右の壁を追加する",
    "両端で止まるか試す"
   ],
   "quiz": {
    "q": "Math.min(280, x) の結果は？",
    "options": [
     "280とxの小さい方",
     "280とxの大きい方",
     "いつも280"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「壁で止まる当たり判定」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-53",
   "num": 53,
   "chapter": "章8 ゲーム開発応用",
   "title": "アイテムを取ってスコアアップ",
   "guide": "ナビ「ゲームらしく、アイテムに触れたらスコアが増える仕組みを作ろう。2つの物の座標が近いかどうかで『触れた』を判定します。」",
   "mission": "ミッション：スコアが10点増えるようにし、取ったアイテムは別の場所へ移動させよう",
   "chips": [
    "スコア",
    "距離判定",
    "Math.abs",
    "再配置"
   ],
   "file": "index.html",
   "code": "<style>\n  #stage{position:relative;width:320px;height:200px;background:#eefbf0;border-radius:12px}\n  #hero,#item{position:absolute;font-size:30px}\n  #hero{left:20px;top:80px} #item{left:200px;top:80px}\n</style>\n<p>スコア：<span id=\"score\">0</span></p>\n<div id=\"stage\"><div id=\"hero\">🐶</div><div id=\"item\">🍎</div></div>\n<script>\n  let x=20, score=0;\n  const hero=document.getElementById('hero'), item=document.getElementById('item');\n  document.addEventListener('keydown', e=>{\n    if(e.key==='ArrowRight') x=x+10;\n    if(e.key==='ArrowLeft') x=x-10;\n    hero.style.left=x+'px';\n    if(Math.abs(x-200)<25){\n      // ここでスコアを10増やして表示し、アイテムを左端近くへ移そう\n    }\n  });\n</script>",
   "check": "score\\s*=\\s*score\\s*\\+\\s*10[\\s\\S]*item\\.style\\.left",
   "hint": "ヒント：score=score+10; のあと score表示を更新し、item.style.left='40px'; のように移します。判定の200も合わせて変えると本格的です。",
   "steps": [
    "右へ進んでりんごに近づく",
    "Math.absで距離を見ていることを確認する",
    "スコア加算と表示更新を追加する",
    "アイテムの移動も追加して試す"
   ],
   "quiz": {
    "q": "Math.abs(x-200) が表すものは？",
    "options": [
     "xと200の合計",
     "xと200の距離",
     "xの2倍"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「アイテムを取ってスコアアップ」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-54",
   "num": 54,
   "chapter": "章8 ゲーム開発応用",
   "title": "敵が左右に動く",
   "guide": "ナビ「敵は自分で動いてほしいですね。タイマーで少しずつ座標を変え、端に着いたら向きを反転させる。これでパトロールする敵の完成です。」",
   "mission": "ミッション：敵の速さを2倍（1回に8px移動）にし、右端を280にしましょう",
   "chips": [
    "setInterval",
    "向き",
    "反転",
    "自動移動"
   ],
   "file": "index.html",
   "code": "<style>\n  #stage{position:relative;width:320px;height:140px;background:#f3efff;border-radius:12px}\n  #enemy{position:absolute;left:0;top:50px;font-size:32px}\n</style>\n<div id=\"stage\"><div id=\"enemy\">👾</div></div>\n<script>\n  let ex=0, dir=1;\n  const enemy=document.getElementById('enemy');\n  setInterval(()=>{\n    ex=ex+dir*4;\n    if(ex>260 || ex<0) dir=dir*-1;\n    enemy.style.left=ex+'px';\n  },50);\n</script>",
   "check": "dir\\s*\\*\\s*8[\\s\\S]*ex\\s*>\\s*280|ex\\s*>\\s*280[\\s\\S]*dir\\s*\\*\\s*8",
   "hint": "ヒント：ex=ex+dir*8; と if(ex>280 || ex<0) の2か所を変更します。",
   "steps": [
    "敵が往復する様子を見る",
    "dirが反転する条件を読む",
    "速さと右端を変更する",
    "動きが速くなったか確認する"
   ],
   "quiz": {
    "q": "dir=dir*-1 は何をしている？",
    "options": [
     "敵を消す",
     "速さを0にする",
     "向きを反転する"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「敵が左右に動く」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-55",
   "num": 55,
   "chapter": "章8 ゲーム開発応用",
   "title": "敵に触れたらゲームオーバー",
   "guide": "ナビ「敵に触れたら終わり、というルールを入れよう。触れた判定ができたら、タイマーを止めてメッセージを出すのがポイントです。」",
   "mission": "ミッション：触れたときに「ゲームオーバー！」と表示し、タイマーを止めよう",
   "chips": [
    "ゲームオーバー",
    "clearInterval",
    "判定",
    "メッセージ"
   ],
   "file": "index.html",
   "code": "<style>\n  #stage{position:relative;width:320px;height:160px;background:#ffeef2;border-radius:12px}\n  #hero,#enemy{position:absolute;font-size:30px;top:60px}\n  #hero{left:140px} #enemy{left:0}\n</style>\n<div id=\"stage\"><div id=\"hero\">🐱</div><div id=\"enemy\">👾</div></div>\n<p id=\"msg\">敵が近づいてくるよ</p>\n<script>\n  let ex=0;\n  const enemy=document.getElementById('enemy'), msg=document.getElementById('msg');\n  const timer=setInterval(()=>{\n    ex=ex+4;\n    enemy.style.left=ex+'px';\n    if(Math.abs(ex-140)<25){\n      // ここでメッセージ表示とタイマー停止をしよう\n    }\n  },50);\n</script>",
   "check": "ゲームオーバー[\\s\\S]*clearInterval\\(\\s*timer\\s*\\)|clearInterval\\(\\s*timer\\s*\\)[\\s\\S]*ゲームオーバー",
   "hint": "ヒント：msg.textContent='ゲームオーバー！'; と clearInterval(timer); を判定の中に書きます。",
   "steps": [
    "敵が猫に触れるまで待つ",
    "判定の条件を読む",
    "メッセージと停止を追加する",
    "触れた瞬間に止まるか確認する"
   ],
   "quiz": {
    "q": "setIntervalを止める命令は？",
    "options": [
     "clearInterval",
     "stopTimer",
     "endInterval"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「敵に触れたらゲームオーバー」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-56",
   "num": 56,
   "chapter": "章8 ゲーム開発応用",
   "title": "ステージを進める",
   "guide": "ナビ「アイテムを全部取ったら次のステージへ。ステージ番号を持っておいて、条件を満たしたら番号を増やして配置をリセットする作りです。」",
   "mission": "ミッション：ステージが2になったら「ステージ2 スタート！」と表示しましょう",
   "chips": [
    "ステージ",
    "リセット",
    "条件達成",
    "状態管理"
   ],
   "file": "index.html",
   "code": "<style>\n  #stage{position:relative;width:320px;height:160px;background:#e8f6ff;border-radius:12px}\n  #hero{position:absolute;left:10px;top:60px;font-size:30px}\n</style>\n<p>ステージ：<span id=\"st\">1</span>　取った数：<span id=\"got\">0</span>/3</p>\n<div id=\"stage\"><div id=\"hero\">🏃</div></div>\n<p id=\"msg\"></p>\n<button id=\"take\">アイテムを取る</button>\n<script>\n  let stage=1, got=0;\n  const st=document.getElementById('st'), gotEl=document.getElementById('got'), msg=document.getElementById('msg');\n  document.getElementById('take').onclick=()=>{\n    got=got+1;\n    if(got>=3){\n      stage=stage+1; got=0;\n      // ここでステージ2のメッセージを表示しよう\n    }\n    st.textContent=stage; gotEl.textContent=got;\n  };\n</script>",
   "check": "stage\\s*===?\\s*2[\\s\\S]*ステージ2|ステージ2[\\s\\S]*stage\\s*===?\\s*2",
   "hint": "ヒント：if(stage===2) msg.textContent='ステージ2 スタート！'; を追加します。",
   "steps": [
    "ボタンを3回押してステージが進むのを見る",
    "gotとstageの変化を読む",
    "ステージ2のメッセージを追加する",
    "もう一度3回押して確認する"
   ],
   "quiz": {
    "q": "ステージを進めたあと got=0 にする理由は？",
    "options": [
     "表示を消すため",
     "次のステージ用に数え直すため",
     "ボタンを止めるため"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「ステージを進める」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-57",
   "num": 57,
   "chapter": "章8 ゲーム開発応用",
   "title": "制限時間カウントダウン",
   "guide": "ナビ「制限時間があると緊張感が出るね。1秒ごとに残り時間を減らし、0になったら終了。タイマーの応用です。」",
   "mission": "ミッション：残り5秒以下になったら文字を赤くしましょう",
   "chips": [
    "カウントダウン",
    "制限時間",
    "色変更",
    "終了判定"
   ],
   "file": "index.html",
   "code": "<p>残り時間：<span id=\"time\">10</span>秒</p>\n<p id=\"msg\">スタート！</p>\n<script>\n  let left=10;\n  const timeEl=document.getElementById('time'), msg=document.getElementById('msg');\n  const timer=setInterval(()=>{\n    left=left-1;\n    timeEl.textContent=left;\n    // ここで残り5秒以下のとき赤くしよう\n    if(left<=0){\n      clearInterval(timer);\n      msg.textContent='時間切れ！';\n    }\n  },1000);\n</script>",
   "check": "left\\s*<=\\s*5[\\s\\S]{0,80}style\\.color\\s*=\\s*['\\\"]red['\\\"]",
   "hint": "ヒント：if(left<=5) timeEl.style.color='red'; を追加します。",
   "steps": [
    "カウントダウンを見る",
    "leftが減る仕組みを読む",
    "5秒以下で赤くする処理を追加する",
    "色が変わるタイミングを確認する"
   ],
   "quiz": {
    "q": "setIntervalの1000は何を表す？",
    "options": [
     "繰り返し回数",
     "文字の大きさ",
     "1秒ごとの間隔（ミリ秒）"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「制限時間カウントダウン」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-58",
   "num": 58,
   "chapter": "章8 ゲーム開発応用",
   "title": "ライフと残機",
   "guide": "ナビ「一度触れたら終わり、だと厳しいですね。ライフを持たせて、減ったら表示を更新し、0でゲームオーバーにする作りを学ぼう。」",
   "mission": "ミッション：ライフが0になったら「ゲームオーバー」と表示し、ボタンを押せなくしましょう",
   "chips": [
    "ライフ",
    "残機",
    "disabled",
    "状態"
   ],
   "file": "index.html",
   "code": "<p>ライフ：<span id=\"life\">❤️❤️❤️</span></p>\n<p id=\"msg\">敵に触れるとライフが減るよ</p>\n<button id=\"hit\">敵に触れた！</button>\n<script>\n  let life=3;\n  const lifeEl=document.getElementById('life'), msg=document.getElementById('msg'), btn=document.getElementById('hit');\n  btn.onclick=()=>{\n    life=life-1;\n    lifeEl.textContent='❤️'.repeat(Math.max(0,life));\n    // ここでライフ0の処理を追加しよう\n  };\n</script>",
   "check": "life\\s*<=\\s*0[\\s\\S]*ゲームオーバー[\\s\\S]*disabled\\s*=\\s*true|life\\s*<=\\s*0[\\s\\S]*disabled\\s*=\\s*true[\\s\\S]*ゲームオーバー",
   "hint": "ヒント：if(life<=0){ msg.textContent='ゲームオーバー'; btn.disabled=true; } を追加します。",
   "steps": [
    "ボタンを押してハートが減るのを見る",
    "repeatでハートを表示している行を読む",
    "ライフ0の処理を追加する",
    "3回押して止まるか確認する"
   ],
   "quiz": {
    "q": "'❤️'.repeat(2) の結果は？",
    "options": [
     "❤️❤️",
     "❤️2",
     "2❤️"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「ライフと残機」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-59",
   "num": 59,
   "chapter": "章8 ゲーム開発応用",
   "title": "ハイスコアを保存する",
   "guide": "ナビ「ハイスコアはブラウザを閉じても残したいですね。localStorageに保存して、次に開いたとき読み出す。これで記録が残るゲームになります。」",
   "mission": "ミッション：スコアがハイスコアを超えたときだけ、localStorageに保存しましょう",
   "chips": [
    "localStorage",
    "ハイスコア",
    "保存",
    "比較"
   ],
   "file": "index.html",
   "code": "<p>スコア：<span id=\"score\">0</span>　ハイスコア：<span id=\"high\">0</span></p>\n<button id=\"point\">+10点</button>\n<button id=\"finish\">ゲーム終了</button>\n<script>\n  let score=0;\n  let high=Number(localStorage.getItem('gakucode-high')||0);\n  const scoreEl=document.getElementById('score'), highEl=document.getElementById('high');\n  highEl.textContent=high;\n  document.getElementById('point').onclick=()=>{ score=score+10; scoreEl.textContent=score; };\n  document.getElementById('finish').onclick=()=>{\n    // ここで記録更新のときだけ保存しよう\n  };\n</script>",
   "check": "score\\s*>\\s*high[\\s\\S]*localStorage\\.setItem\\(\\s*['\\\"]gakucode-high['\\\"]",
   "hint": "ヒント：if(score>high){ high=score; localStorage.setItem('gakucode-high',high); highEl.textContent=high; } と書きます。",
   "steps": [
    "点を取って終了ボタンを押す",
    "getItemで読み出している行を読む",
    "記録更新時の保存を追加する",
    "再実行してハイスコアが残るか確認する"
   ],
   "quiz": {
    "q": "localStorageに保存したデータは？",
    "options": [
     "すぐ消える",
     "ブラウザを閉じても残る",
     "サーバーに送られる"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「ハイスコアを保存する」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-60",
   "num": 60,
   "chapter": "章8 ゲーム開発応用",
   "title": "ゲームを完成させる（総合）",
   "guide": "ナビ「章8のまとめです。移動・アイテム・スコア・制限時間を組み合わせた小さなゲームを完成させよう。部品を組み合わせるのが作品づくりの力です。」",
   "mission": "ミッション：制限時間内に3個取れたら「クリア！」と表示しましょう",
   "chips": [
    "総合",
    "組み合わせ",
    "クリア判定",
    "完成"
   ],
   "file": "index.html",
   "code": "<style>\n  #stage{position:relative;width:320px;height:180px;background:#eef6ff;border-radius:12px}\n  #hero,#item{position:absolute;font-size:28px;top:70px}\n  #hero{left:10px} #item{left:150px}\n</style>\n<p>取った数：<span id=\"got\">0</span>/3　残り：<span id=\"time\">15</span>秒</p>\n<div id=\"stage\"><div id=\"hero\">🐱</div><div id=\"item\">⭐</div></div>\n<p id=\"msg\">矢印キーで星を取りに行こう</p>\n<script>\n  let x=10, got=0, left=15, itemX=150;\n  const hero=document.getElementById('hero'), item=document.getElementById('item');\n  const gotEl=document.getElementById('got'), timeEl=document.getElementById('time'), msg=document.getElementById('msg');\n  document.addEventListener('keydown', e=>{\n    if(e.key==='ArrowRight') x=x+10;\n    if(e.key==='ArrowLeft') x=x-10;\n    x=Math.max(0,Math.min(280,x));\n    hero.style.left=x+'px';\n    if(Math.abs(x-itemX)<25){\n      got=got+1; gotEl.textContent=got;\n      itemX=40+Math.random()*240; item.style.left=itemX+'px';\n      // ここで3個取れたらクリア表示をしよう\n    }\n  });\n  const timer=setInterval(()=>{\n    left=left-1; timeEl.textContent=left;\n    if(left<=0){ clearInterval(timer); msg.textContent='時間切れ…'; }\n  },1000);\n</script>",
   "check": "got\\s*>=\\s*3[\\s\\S]*クリア",
   "hint": "ヒント：if(got>=3){ msg.textContent='クリア！'; clearInterval(timer); } を追加します。",
   "steps": [
    "星を取って数が増えるのを確認する",
    "移動・判定・時間の部品を見分ける",
    "クリア判定を追加する",
    "15秒以内に3個取って試す"
   ],
   "quiz": {
    "q": "部品を組み合わせて作品を作るとき大切なのは？",
    "options": [
     "全部1行に書く",
     "変数を使わない",
     "各部品の役割を分けて考える"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」ゲーム制作",
   "fun": "自由チャレンジ：「ゲームを完成させる（総合）」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-61",
   "num": 61,
   "chapter": "章9 実用Webアプリ",
   "title": "カレンダーを表示する",
   "guide": "ナビ「実用アプリ章です。まずは今月のカレンダーを表で表示しましょう。日付の計算はDateに任せて、並べ方を工夫するのがポイントです。」",
   "mission": "ミッション：今日の日付のマスに背景色を付けて目立たせよう",
   "chips": [
    "Date",
    "カレンダー",
    "表",
    "今日"
   ],
   "file": "index.html",
   "code": "<style> td{border:1px solid #ccc;padding:8px;text-align:center} .today{background:#ffe08a;font-weight:bold} </style>\n<h2 id=\"title\"></h2>\n<table id=\"cal\"></table>\n<script>\n  const now=new Date();\n  const year=now.getFullYear(), month=now.getMonth();\n  document.getElementById('title').textContent=year+'年'+(month+1)+'月';\n  const last=new Date(year,month+1,0).getDate();\n  let html='<tr><th>日</th><th>月</th><th>火</th><th>水</th><th>木</th><th>金</th><th>土</th></tr><tr>';\n  const firstDay=new Date(year,month,1).getDay();\n  for(let i=0;i<firstDay;i++) html+='<td></td>';\n  for(let d=1;d<=last;d++){\n    // ここで今日の日付なら class='today' を付けよう\n    html+='<td>'+d+'</td>';\n    if((firstDay+d)%7===0) html+='</tr><tr>';\n  }\n  html+='</tr>';\n  document.getElementById('cal').innerHTML=html;\n</script>",
   "check": "d\\s*===?\\s*now\\.getDate\\(\\)[\\s\\S]{0,120}today",
   "hint": "ヒント：const cls=(d===now.getDate()) ? \" class='today'\" : ''; として '<td'+cls+'>' と組み立てます。",
   "steps": [
    "カレンダーが表示されるのを確認する",
    "月の最終日を求める行を読む",
    "今日のマスにclassを付ける",
    "今日が色付くか確認する"
   ],
   "quiz": {
    "q": "new Date(year, month+1, 0).getDate() は何を求める？",
    "options": [
     "その月の最終日",
     "来月の1日",
     "今日の曜日"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「カレンダーを表示する」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-62",
   "num": 62,
   "chapter": "章9 実用Webアプリ",
   "title": "予定をカレンダーに付ける",
   "guide": "ナビ「予定を日付ごとに持っておくと、カレンダーに表示できます。オブジェクトのキーを日付にするのがコツです。」",
   "mission": "ミッション：15日に「発表会」の予定を追加して表示しましょう",
   "chips": [
    "オブジェクト",
    "予定",
    "キー",
    "表示"
   ],
   "file": "index.html",
   "code": "<style> .day{border:1px solid #ddd;border-radius:8px;padding:8px;margin:6px 0} .plan{color:#2563eb;font-weight:bold} </style>\n<div id=\"list\"></div>\n<script>\n  const plans={ 3:'部活の試合', 10:'小テスト', 20:'遠足' };\n  // ここに15日の予定を追加しよう\n  let html='';\n  for(let d=1;d<=31;d++){\n    if(plans[d]) html+=\"<div class='day'>\"+d+\"日 <span class='plan'>\"+plans[d]+\"</span></div>\";\n  }\n  document.getElementById('list').innerHTML=html;\n</script>",
   "check": "plans\\[\\s*15\\s*\\]\\s*=\\s*['\\\"]発表会['\\\"]|15\\s*:\\s*['\\\"]発表会['\\\"]",
   "hint": "ヒント：plans[15]='発表会'; を表示の前に追加するか、最初のオブジェクトに 15:'発表会' を足します。",
   "steps": [
    "予定が日付順に表示されるのを見る",
    "plans[d]で取り出す仕組みを読む",
    "15日の予定を追加する",
    "表示されるか確認する"
   ],
   "quiz": {
    "q": "plans[10] で取り出せるものは？",
    "options": [
     "予定の個数",
     "10日の予定",
     "10番目のキー"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「予定をカレンダーに付ける」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-63",
   "num": 63,
   "chapter": "章9 実用Webアプリ",
   "title": "家計簿の合計と残り",
   "guide": "ナビ「お金の記録は実用アプリの定番ですね。支出を配列で持って、合計と予算の残りを計算しましょう。reduceが活躍します。」",
   "mission": "ミッション：残りが1000円未満になったら「使いすぎ注意」と表示しましょう",
   "chips": [
    "家計簿",
    "reduce",
    "予算",
    "警告"
   ],
   "file": "index.html",
   "code": "<p>予算：5000円</p>\n<p>支出合計：<span id=\"total\">0</span>円　残り：<span id=\"left\">0</span>円</p>\n<p id=\"msg\"></p>\n<script>\n  const budget=5000;\n  const expenses=[1200,800,1500,600];\n  const total=expenses.reduce((sum,v)=>sum+v,0);\n  const left=budget-total;\n  document.getElementById('total').textContent=total;\n  document.getElementById('left').textContent=left;\n  // ここで残りが少ないときの警告を追加しよう\n</script>",
   "check": "left\\s*<\\s*1000[\\s\\S]*使いすぎ注意",
   "hint": "ヒント：if(left<1000) document.getElementById('msg').textContent='使いすぎ注意'; を追加します。支出を増やして試してみましょう。",
   "steps": [
    "合計と残りを確認する",
    "reduceの計算を読む",
    "警告の条件を追加する",
    "支出の数字を変えて警告を出す"
   ],
   "quiz": {
    "q": "reduce((sum,v)=>sum+v,0) は何をする？",
    "options": [
     "配列を並べ替える",
     "最大値を消す",
     "配列の合計を求める"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「家計簿の合計と残り」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-64",
   "num": 64,
   "chapter": "章9 実用Webアプリ",
   "title": "カテゴリ別に集計する",
   "guide": "ナビ「支出をカテゴリ別にまとめると、使い道が見えてくります。オブジェクトに足し込んでいく集計パターンを覚えよう。」",
   "mission": "ミッション：「交通」カテゴリの支出を1件追加して、集計に反映させよう",
   "chips": [
    "集計",
    "カテゴリ",
    "オブジェクト",
    "足し込み"
   ],
   "file": "index.html",
   "code": "<div id=\"out\"></div>\n<script>\n  const records=[\n    {cat:'食費',amount:800},{cat:'文房具',amount:450},\n    {cat:'食費',amount:600},{cat:'交通',amount:320}\n  ];\n  // ここに交通の記録を1件追加しよう\n  const totals={};\n  records.forEach(r=>{ totals[r.cat]=(totals[r.cat]||0)+r.amount; });\n  document.getElementById('out').innerHTML=\n    Object.keys(totals).map(c=>c+'：'+totals[c]+'円').join('<br>');\n</script>",
   "check": "records\\.push\\(\\s*\\{\\s*cat\\s*:\\s*['\\\"]交通['\\\"]",
   "hint": "ヒント：records.push({cat:'交通',amount:200}); のように集計の前に追加します。",
   "steps": [
    "カテゴリ別の合計を見る",
    "totalsへの足し込みを読む",
    "交通の記録を追加する",
    "交通の合計が増えるか確認する"
   ],
   "quiz": {
    "q": "(totals[r.cat]||0) の意味は？",
    "options": [
     "まだ無ければ0として扱う",
     "必ず0にする",
     "エラーを出す"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「カテゴリ別に集計する」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-65",
   "num": 65,
   "chapter": "章9 実用Webアプリ",
   "title": "アンケート集計と割合",
   "guide": "ナビ「アンケート結果は割合で見せると分かりやすいです。票数を数えて、全体に対するパーセントを計算しましょう。」",
   "mission": "ミッション：各選択肢の割合（%）も一緒に表示しましょう",
   "chips": [
    "アンケート",
    "集計",
    "割合",
    "パーセント"
   ],
   "file": "index.html",
   "code": "<div id=\"out\"></div>\n<script>\n  const answers=['A','B','A','C','A','B','A','C','B','A'];\n  const counts={A:0,B:0,C:0};\n  answers.forEach(a=>counts[a]=counts[a]+1);\n  const total=answers.length;\n  document.getElementById('out').innerHTML=\n    Object.keys(counts).map(k=>k+'：'+counts[k]+'票').join('<br>');\n  // ここで割合の表示に書き換えよう（上の表示を割合付きに）\n</script>",
   "check": "counts\\[k\\]\\s*/\\s*total\\s*\\*\\s*100",
   "hint": "ヒント：表示の式を k+'：'+counts[k]+'票（'+(counts[k]/total*100)+'%）' のように変えます。",
   "steps": [
    "票数の表示を確認する",
    "countsの数え方を読む",
    "割合の計算を加える",
    "合計が100%になるか確認する"
   ],
   "quiz": {
    "q": "割合（%）の計算式は？",
    "options": [
     "全体÷部分×100",
     "部分÷全体×100",
     "部分×全体"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「アンケート集計と割合」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-66",
   "num": 66,
   "chapter": "章9 実用Webアプリ",
   "title": "検索と絞り込みを組み合わせる",
   "guide": "ナビ「実用アプリでは、キーワード検索とカテゴリ絞り込みを同時に使うことが多いです。条件を2つ重ねる書き方を学ぼう。」",
   "mission": "ミッション：カテゴリが「本」で、名前に「図鑑」を含むものだけ表示しましょう",
   "chips": [
    "filter",
    "検索",
    "絞り込み",
    "複合条件"
   ],
   "file": "index.html",
   "code": "<ul id=\"list\"></ul>\n<script>\n  const items=[\n    {name:'動物図鑑',cat:'本'},{name:'植物図鑑',cat:'本'},\n    {name:'色えんぴつ',cat:'文房具'},{name:'世界地図',cat:'本'}\n  ];\n  const result=items.filter(item=>item.cat==='本');\n  // ここで名前の条件も加えよう\n  document.getElementById('list').innerHTML=result.map(i=>'<li>'+i.name+'</li>').join('');\n</script>",
   "check": "cat\\s*===?\\s*['\\\"]本['\\\"]\\s*&&[\\s\\S]{0,60}includes\\(\\s*['\\\"]図鑑['\\\"]\\s*\\)",
   "hint": "ヒント：filterの条件を item.cat==='本' && item.name.includes('図鑑') にします。",
   "steps": [
    "本だけが表示されるのを見る",
    "filterの条件を読む",
    "名前の条件を&&で追加する",
    "図鑑2件だけになるか確認する"
   ],
   "quiz": {
    "q": "&& はどういう意味？",
    "options": [
     "どちらか一方",
     "条件を反転",
     "両方の条件を満たす"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「検索と絞り込みを組み合わせる」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-67",
   "num": 67,
   "chapter": "章9 実用Webアプリ",
   "title": "図書検索アプリの実践",
   "guide": "ナビ「学校図書室の検索をイメージしましょう。入力するたびに結果が変わる、リアルタイム検索の作りです。」",
   "mission": "ミッション：検索結果が0件のとき「見つかりませんでした」と表示しましょう",
   "chips": [
    "リアルタイム検索",
    "inputイベント",
    "0件表示",
    "実践"
   ],
   "file": "index.html",
   "code": "<input id=\"q\" placeholder=\"本の名前で検索\">\n<ul id=\"list\"></ul>\n<p id=\"msg\"></p>\n<script>\n  const books=['星空の図鑑','海の生き物','日本の歴史','宇宙のふしぎ','川の生き物'];\n  const q=document.getElementById('q'), list=document.getElementById('list'), msg=document.getElementById('msg');\n  function show(){\n    const result=books.filter(b=>b.includes(q.value));\n    list.innerHTML=result.map(b=>'<li>'+b+'</li>').join('');\n    // ここで0件のときのメッセージを追加しよう\n  }\n  q.addEventListener('input',show);\n  show();\n</script>",
   "check": "result\\.length\\s*===?\\s*0[\\s\\S]*見つかりませんでした",
   "hint": "ヒント：msg.textContent = (result.length===0) ? '見つかりませんでした' : ''; を追加します。",
   "steps": [
    "文字を入力して絞り込まれるのを見る",
    "inputイベントの仕組みを読む",
    "0件メッセージを追加する",
    "存在しない言葉で試す"
   ],
   "quiz": {
    "q": "inputイベントはいつ起きる？",
    "options": [
     "入力内容が変わるたび",
     "ページを開いたときだけ",
     "ボタンを押したとき"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「図書検索アプリの実践」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-68",
   "num": 68,
   "chapter": "章9 実用Webアプリ",
   "title": "申込フォームを実用にする",
   "guide": "ナビ「行事の申込フォームを作ろう。入力チェックと、送信後の確認表示までが実用フォームの形です。」",
   "mission": "ミッション：名前が空のとき「名前を入力してください」と表示して止めよう",
   "chips": [
    "フォーム",
    "入力チェック",
    "確認表示",
    "実用"
   ],
   "file": "index.html",
   "code": "<p>名前：<input id=\"name\"></p>\n<p>人数：<input id=\"num\" type=\"number\" value=\"1\"></p>\n<button id=\"send\">申し込む</button>\n<p id=\"msg\"></p>\n<script>\n  document.getElementById('send').onclick=()=>{\n    const name=document.getElementById('name').value;\n    const num=document.getElementById('num').value;\n    const msg=document.getElementById('msg');\n    // ここで名前が空のときのチェックを追加しよう\n    msg.textContent=name+'さん、'+num+'人で申し込みを受け付けました。';\n  };\n</script>",
   "check": "name\\s*===?\\s*['\\\"]['\\\"][\\s\\S]*名前を入力してください[\\s\\S]*return",
   "hint": "ヒント：if(name===''){ msg.textContent='名前を入力してください'; return; } を受付表示の前に書きます。",
   "steps": [
    "名前を入れて申し込む",
    "空のまま申し込んでみる",
    "空チェックとreturnを追加する",
    "両方の場合を確認する"
   ],
   "quiz": {
    "q": "return を書くとどうなる？",
    "options": [
     "ページを再読み込みする",
     "その関数の処理をそこで終える",
     "入力を消す"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「申込フォームを実用にする」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-69",
   "num": 69,
   "chapter": "章9 実用Webアプリ",
   "title": "CSV風データを読み込む",
   "guide": "ナビ「表計算ソフトのデータはCSVという形で受け渡しされます。文字列をsplitで分けて、データとして扱う方法を学ぼう。」",
   "mission": "ミッション：CSVに4人目の行「佐藤,85」を追加して、平均に反映させよう",
   "chips": [
    "CSV",
    "split",
    "文字列処理",
    "平均"
   ],
   "file": "index.html",
   "code": "<div id=\"out\"></div>\n<script>\n  const csv='田中,80\\n鈴木,90\\n高橋,70';\n  const rows=csv.split('\\n').map(line=>{\n    const parts=line.split(',');\n    return {name:parts[0], score:Number(parts[1])};\n  });\n  const avg=rows.reduce((s,r)=>s+r.score,0)/rows.length;\n  document.getElementById('out').innerHTML=\n    rows.map(r=>r.name+'：'+r.score+'点').join('<br>')+'<br>平均：'+avg+'点';\n</script>",
   "check": "csv\\s*=\\s*'[^']*佐藤\\s*,\\s*85",
   "hint": "ヒント：csvの文字列の最後に \\n佐藤,85 を足します。",
   "steps": [
    "3人の平均を確認する",
    "splitで分けている行を読む",
    "4人目を追加する",
    "平均が変わるか確認する"
   ],
   "quiz": {
    "q": "line.split(',') は何をする？",
    "options": [
     ",を消す",
     "文字列を逆にする",
     ",で区切って配列にする"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「CSV風データを読み込む」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-70",
   "num": 70,
   "chapter": "章9 実用Webアプリ",
   "title": "実用アプリを仕上げる（部活連絡板）",
   "guide": "ナビ「章9のまとめ、部活の連絡板です。投稿・一覧表示・保存を組み合わせれば、実際に使えるアプリになります。」",
   "mission": "ミッション：投稿をlocalStorageに保存し、再読み込みしても残るようにしましょう",
   "chips": [
    "総合",
    "投稿",
    "保存",
    "連絡板"
   ],
   "file": "index.html",
   "code": "<input id=\"text\" placeholder=\"連絡を書く\">\n<button id=\"post\">投稿</button>\n<ul id=\"list\"></ul>\n<script>\n  let posts=JSON.parse(localStorage.getItem('gakucode-board')||'[]');\n  const list=document.getElementById('list');\n  function show(){ list.innerHTML=posts.map(p=>'<li>'+p+'</li>').join(''); }\n  document.getElementById('post').onclick=()=>{\n    const text=document.getElementById('text').value;\n    if(text==='') return;\n    posts.unshift(text);\n    // ここで保存を追加しよう\n    show();\n  };\n  show();\n</script>",
   "check": "localStorage\\.setItem\\(\\s*['\\\"]gakucode-board['\\\"]\\s*,\\s*JSON\\.stringify\\(\\s*posts\\s*\\)\\s*\\)",
   "hint": "ヒント：localStorage.setItem('gakucode-board', JSON.stringify(posts)); を投稿処理の中に追加します。",
   "steps": [
    "投稿して一覧に出るのを確認する",
    "読み出しの行を読む",
    "保存の行を追加する",
    "再実行して投稿が残るか確認する"
   ],
   "quiz": {
    "q": "配列をlocalStorageに保存するとき必要な変換は？",
    "options": [
     "JSON.stringify",
     "Number",
     "split"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「実用アプリを仕上げる（部活連絡板）」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-71",
   "num": 71,
   "chapter": "章10 グラフとデータ可視化",
   "title": "canvasに図形を描く",
   "guide": "ナビ「グラフ章の始まりはcanvasです。JavaScriptで絵を描ける場所で、四角や丸を座標で指定して描きます。」",
   "mission": "ミッション：半径30の青い丸を、x=200,y=80の位置に追加で描こう",
   "chips": [
    "canvas",
    "描画",
    "arc",
    "座標"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"320\" height=\"180\" style=\"background:#f7fbff;border-radius:12px\"></canvas>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  ctx.fillStyle='#f59e0b';\n  ctx.fillRect(30,60,80,80);\n  ctx.fillStyle='#ef4444';\n  ctx.beginPath();\n  ctx.arc(90,60,30,0,Math.PI*2);\n  ctx.fill();\n  // ここに青い丸を追加しよう\n</script>",
   "check": "fillStyle\\s*=\\s*['\\\"](blue|#2563eb|#3b82f6)['\\\"][\\s\\S]*arc\\(\\s*200\\s*,\\s*80\\s*,\\s*30",
   "hint": "ヒント：ctx.fillStyle='blue'; ctx.beginPath(); ctx.arc(200,80,30,0,Math.PI*2); ctx.fill(); を追加します。",
   "steps": [
    "四角と丸が描かれるのを見る",
    "fillRectとarcの引数を読む",
    "青い丸を追加する",
    "位置と大きさを確認する"
   ],
   "quiz": {
    "q": "ctx.arc(200,80,30,...) の30は何？",
    "options": [
     "円の色",
     "円の半径",
     "線の太さ"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「canvasに図形を描く」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-72",
   "num": 72,
   "chapter": "章10 グラフとデータ可視化",
   "title": "canvasでアニメーション",
   "guide": "ナビ「描いて、消して、少しずらして描く。これを繰り返すとアニメーションになります。ゲームでも使った考え方ですね。」",
   "mission": "ミッション：ボールの速さを2倍にし、色を緑に変えよう",
   "chips": [
    "アニメーション",
    "clearRect",
    "requestAnimationFrame",
    "移動"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"320\" height=\"180\" style=\"background:#f7fbff;border-radius:12px\"></canvas>\n<script>\n  const cv=document.getElementById('cv'), ctx=cv.getContext('2d');\n  let x=20;\n  function draw(){\n    ctx.clearRect(0,0,320,180);\n    ctx.fillStyle='#ef4444';\n    ctx.beginPath();\n    ctx.arc(x,90,20,0,Math.PI*2);\n    ctx.fill();\n    x=x+2;\n    if(x>340) x=-20;\n    requestAnimationFrame(draw);\n  }\n  draw();\n</script>",
   "check": "fillStyle\\s*=\\s*['\\\"](green|#16a34a|#22c55e)['\\\"][\\s\\S]*x\\s*=\\s*x\\s*\\+\\s*4|x\\s*=\\s*x\\s*\\+\\s*4[\\s\\S]*fillStyle\\s*=\\s*['\\\"](green|#16a34a|#22c55e)['\\\"]",
   "hint": "ヒント：fillStyleを'green'に、x=x+2 を x=x+4 に変更します。",
   "steps": [
    "ボールが動くのを見る",
    "clearRectで消していることを確認する",
    "速さと色を変更する",
    "変化を確認する"
   ],
   "quiz": {
    "q": "アニメーションで毎回clearRectする理由は？",
    "options": [
     "色を変えるため",
     "速くするため",
     "前の絵を消して残像を防ぐため"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「canvasでアニメーション」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-73",
   "num": 73,
   "chapter": "章10 グラフとデータ可視化",
   "title": "棒グラフを描く",
   "guide": "ナビ「データを見せる基本は棒グラフです。値の大きさに比例した高さの四角を並べるだけ。比例の計算がポイントです。」",
   "mission": "ミッション：4つ目のデータ「金曜 60」を追加して棒を4本にしましょう",
   "chips": [
    "棒グラフ",
    "比例",
    "配列",
    "描画"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"340\" height=\"220\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  const data=[{label:'月曜',value:40},{label:'火曜',value:70},{label:'水曜',value:55}];\n  // ここに金曜のデータを追加しよう\n  data.forEach((d,i)=>{\n    const h=d.value*2;\n    ctx.fillStyle='#3b82f6';\n    ctx.fillRect(30+i*80,190-h,50,h);\n    ctx.fillStyle='#333';\n    ctx.fillText(d.label,38+i*80,208);\n    ctx.fillText(d.value,45+i*80,182-h);\n  });\n</script>",
   "check": "金曜['\\\"]?\\s*,\\s*value\\s*:\\s*60|label\\s*:\\s*['\\\"]金曜['\\\"]\\s*,\\s*value\\s*:\\s*60",
   "hint": "ヒント：data.push({label:'金曜',value:60}); を描画の前に追加します。",
   "steps": [
    "棒が3本描かれるのを見る",
    "高さ=value*2の比例を読む",
    "金曜のデータを追加する",
    "棒が4本になるか確認する"
   ],
   "quiz": {
    "q": "値70の棒の高さは（高さ=値×2）？",
    "options": [
     "140",
     "70",
     "35"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「棒グラフを描く」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-74",
   "num": 74,
   "chapter": "章10 グラフとデータ可視化",
   "title": "折れ線グラフを描く",
   "guide": "ナビ「変化を見るなら折れ線グラフですね。点を打って線でつなぐ。y座標は下が大きいので、引き算で上下を逆にするのがコツです。」",
   "mission": "ミッション：気温データに6日目「24」を追加して、点が6個になるようにしましょう",
   "chips": [
    "折れ線グラフ",
    "lineTo",
    "座標変換",
    "変化"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"340\" height=\"220\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  const temps=[18,20,19,22,21];\n  // ここに6日目の気温を追加しよう\n  ctx.strokeStyle='#ef4444'; ctx.lineWidth=2; ctx.beginPath();\n  temps.forEach((t,i)=>{\n    const x=30+i*55, y=190-t*6;\n    if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);\n  });\n  ctx.stroke();\n  temps.forEach((t,i)=>{\n    ctx.fillStyle='#ef4444';\n    ctx.beginPath(); ctx.arc(30+i*55,190-t*6,4,0,Math.PI*2); ctx.fill();\n  });\n</script>",
   "check": "temps\\.push\\(\\s*24\\s*\\)|21\\s*,\\s*24\\s*\\]",
   "hint": "ヒント：temps.push(24); を描画の前に追加するか、配列の最後に24を足します。",
   "steps": [
    "折れ線が描かれるのを見る",
    "y=190-t*6の変換を読む",
    "6日目を追加する",
    "点が6個になるか確認する"
   ],
   "quiz": {
    "q": "気温が高いほどyを小さくする理由は？",
    "options": [
     "色を変えるため",
     "canvasは下ほどyが大きいため",
     "線を太くするため"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「折れ線グラフを描く」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-75",
   "num": 75,
   "chapter": "章10 グラフとデータ可視化",
   "title": "円グラフ風に割合を示す",
   "guide": "ナビ「割合を見せるなら円グラフです。全体に対する割合を角度に変えて、扇形を描く。角度の計算を体験しましょう。」",
   "mission": "ミッション：「その他 20%」の扇形を灰色で追加して、円を完成させよう",
   "chips": [
    "円グラフ",
    "割合",
    "角度",
    "扇形"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"260\" height=\"220\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<p>青50%　赤30%　その他20%</p>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  function slice(startRate,endRate,color){\n    ctx.fillStyle=color; ctx.beginPath();\n    ctx.moveTo(130,110);\n    ctx.arc(130,110,90,startRate*Math.PI*2,endRate*Math.PI*2);\n    ctx.closePath(); ctx.fill();\n  }\n  slice(0,0.5,'#3b82f6');\n  slice(0.5,0.8,'#ef4444');\n  // ここに残りの扇形を追加しよう\n</script>",
   "check": "slice\\(\\s*0\\.8\\s*,\\s*1(\\.0)?\\s*,\\s*['\\\"](gray|grey|#9ca3af|#6b7280)['\\\"]\\s*\\)",
   "hint": "ヒント：slice(0.8,1,'gray'); を追加します。0.8から1.0までが残り20%です。",
   "steps": [
    "円の8割が描かれるのを見る",
    "割合から角度への変換を読む",
    "残りの扇形を追加する",
    "円が完成するか確認する"
   ],
   "quiz": {
    "q": "割合0.25は円の何度分？",
    "options": [
     "25度",
     "180度",
     "90度"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「円グラフ風に割合を示す」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-76",
   "num": 76,
   "chapter": "章10 グラフとデータ可視化",
   "title": "データでグラフを更新する",
   "guide": "ナビ「ボタンでデータを増やして、グラフを描き直す仕組みを作ろう。描画を関数にまとめると、何度でも更新できます。」",
   "mission": "ミッション：「水曜+10」ボタンも追加して、水曜の棒が伸びるようにしましょう",
   "chips": [
    "再描画",
    "関数化",
    "更新",
    "ボタン"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"340\" height=\"220\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas><br>\n<button id=\"mon\">月曜+10</button>\n<!-- ここに水曜のボタンを追加しよう -->\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  const data=[40,70,55];\n  const labels=['月曜','火曜','水曜'];\n  function draw(){\n    ctx.clearRect(0,0,340,220);\n    data.forEach((v,i)=>{\n      ctx.fillStyle='#3b82f6';\n      ctx.fillRect(30+i*100,190-v*2,60,v*2);\n      ctx.fillStyle='#333';\n      ctx.fillText(labels[i]+' '+v,38+i*100,208);\n    });\n  }\n  document.getElementById('mon').onclick=()=>{ data[0]=data[0]+10; draw(); };\n  // ここで水曜ボタンの処理を追加しよう\n  draw();\n</script>",
   "check": "水曜\\+10[\\s\\S]*data\\[\\s*2\\s*\\]\\s*=\\s*data\\[\\s*2\\s*\\]\\s*\\+\\s*10",
   "hint": "ヒント：<button id='wed'>水曜+10</button> を追加し、onclickで data[2]=data[2]+10; draw(); とします。",
   "steps": [
    "月曜ボタンで棒が伸びるのを見る",
    "draw関数にまとめる利点を読む",
    "水曜ボタンを追加する",
    "両方のボタンで更新できるか確認する"
   ],
   "quiz": {
    "q": "描画を関数にまとめる利点は？",
    "options": [
     "何度でも描き直せる",
     "色が自動で変わる",
     "データが増える"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「データでグラフを更新する」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-77",
   "num": 77,
   "chapter": "章10 グラフとデータ可視化",
   "title": "軸と目盛りを付ける",
   "guide": "ナビ「グラフには軸と目盛りがあると読み取りやすくなります。線と数字を等間隔に描く練習をしましょう。」",
   "mission": "ミッション：目盛りの数字（0,25,50,75,100）を軸の左に表示しましょう",
   "chips": [
    "軸",
    "目盛り",
    "繰り返し",
    "読みやすさ"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"340\" height=\"240\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  const baseY=200, topY=20;\n  ctx.strokeStyle='#333';\n  ctx.beginPath(); ctx.moveTo(50,topY); ctx.lineTo(50,baseY); ctx.lineTo(320,baseY); ctx.stroke();\n  for(let v=0;v<=100;v=v+25){\n    const y=baseY-(v/100)*(baseY-topY);\n    ctx.strokeStyle='#e5e7eb';\n    ctx.beginPath(); ctx.moveTo(50,y); ctx.lineTo(320,y); ctx.stroke();\n    // ここに目盛りの数字を表示しよう\n  }\n  const data=[40,70,55];\n  data.forEach((v,i)=>{\n    const h=(v/100)*(baseY-topY);\n    ctx.fillStyle='#3b82f6';\n    ctx.fillRect(80+i*80,baseY-h,50,h);\n  });\n</script>",
   "check": "fillText\\(\\s*v\\s*,\\s*\\d+\\s*,\\s*y",
   "hint": "ヒント：ctx.fillStyle='#333'; ctx.fillText(v,25,y+4); を繰り返しの中に追加します。",
   "steps": [
    "軸と横線が描かれるのを見る",
    "目盛りのy計算を読む",
    "数字の表示を追加する",
    "0から100まで表示されるか確認する"
   ],
   "quiz": {
    "q": "v=50のとき、目盛りのyは全体のどこ？",
    "options": [
     "一番上",
     "真ん中あたり",
     "一番下"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「軸と目盛りを付ける」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-78",
   "num": 78,
   "chapter": "章10 グラフとデータ可視化",
   "title": "複数データを比べる",
   "guide": "ナビ「2つのデータを並べると比較しやすくなります。色を変えて棒を2本ずつ並べる、グループ棒グラフを作ろう。」",
   "mission": "ミッション：凡例「青：今年　赤：去年」をグラフの上に表示しましょう",
   "chips": [
    "比較",
    "グループ棒グラフ",
    "凡例",
    "色分け"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"360\" height=\"240\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  const thisYear=[40,70,55], lastYear=[35,60,65];\n  const labels=['4月','5月','6月'];\n  // ここに凡例を描こう\n  labels.forEach((label,i)=>{\n    const x=50+i*105;\n    ctx.fillStyle='#3b82f6'; ctx.fillRect(x,200-thisYear[i]*2,36,thisYear[i]*2);\n    ctx.fillStyle='#ef4444'; ctx.fillRect(x+40,200-lastYear[i]*2,36,lastYear[i]*2);\n    ctx.fillStyle='#333'; ctx.fillText(label,x+22,218);\n  });\n</script>",
   "check": "fillText\\(\\s*['\\\"][^'\\\"]*今年[^'\\\"]*去年[^'\\\"]*['\\\"]",
   "hint": "ヒント：ctx.fillStyle='#333'; ctx.fillText('青：今年　赤：去年',50,24); を描画の前に追加します。",
   "steps": [
    "2色の棒が並ぶのを見る",
    "棒のx座標のずらし方を読む",
    "凡例を追加する",
    "どちらが今年か分かるか確認する"
   ],
   "quiz": {
    "q": "凡例の役割は？",
    "options": [
     "棒を太くする",
     "データを増やす",
     "色の意味を伝える"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「複数データを比べる」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-79",
   "num": 79,
   "chapter": "章10 グラフとデータ可視化",
   "title": "グラフにタイトルと注釈",
   "guide": "ナビ「グラフだけでは伝わらないこともあります。タイトルと注釈で『何のデータか』『何が言えるか』を添えよう。」",
   "mission": "ミッション：タイトル「月ごとの読書冊数」と注釈「6月に増えた」をグラフに表示しましょう",
   "chips": [
    "タイトル",
    "注釈",
    "伝える",
    "可視化"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"360\" height=\"260\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  const data=[12,18,15,26];\n  const labels=['4月','5月','6月','7月'];\n  // ここにタイトルを描こう\n  data.forEach((v,i)=>{\n    ctx.fillStyle='#22c55e';\n    ctx.fillRect(50+i*75,210-v*6,45,v*6);\n    ctx.fillStyle='#333';\n    ctx.fillText(labels[i],60+i*75,228);\n    ctx.fillText(v,66+i*75,202-v*6);\n  });\n  // ここに注釈を描こう\n</script>",
   "check": "月ごとの読書冊数[\\s\\S]*6月に増えた|6月に増えた[\\s\\S]*月ごとの読書冊数",
   "hint": "ヒント：ctx.font='bold 16px sans-serif'; ctx.fillText('月ごとの読書冊数',50,30); と、注釈は ctx.fillText('6月に増えた',50,250); のように描きます。データに合わせて文を直してもOKです。",
   "steps": [
    "棒グラフを見る",
    "データの傾向を言葉にする",
    "タイトルと注釈を追加する",
    "何のグラフか伝わるか確認する"
   ],
   "quiz": {
    "q": "注釈を付ける目的は？",
    "options": [
     "データから言えることを伝える",
     "棒を増やす",
     "色を変える"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「グラフにタイトルと注釈」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-80",
   "num": 80,
   "chapter": "章10 グラフとデータ可視化",
   "title": "データ可視化作品",
   "guide": "ナビ「章10のまとめです。好きなデータを選んで、タイトル・軸・注釈まで付けたグラフ作品を完成させよう。」",
   "mission": "ミッション：自分のデータ（5件以上）で棒グラフを描き、タイトルを付けよう",
   "chips": [
    "総合",
    "作品",
    "データ選択",
    "完成"
   ],
   "file": "index.html",
   "code": "<canvas id=\"cv\" width=\"380\" height=\"260\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<script>\n  const ctx=document.getElementById('cv').getContext('2d');\n  const title='わたしのデータ';\n  const data=[\n    {label:'A',value:30},{label:'B',value:55},{label:'C',value:42}\n  ];\n  // ここでデータを5件以上にし、タイトルを自分のものに変えよう\n  ctx.fillStyle='#333'; ctx.font='bold 16px sans-serif';\n  ctx.fillText(title,40,32);\n  const max=Math.max(...data.map(d=>d.value));\n  data.forEach((d,i)=>{\n    const h=d.value/max*160;\n    ctx.fillStyle='#8b5cf6';\n    ctx.fillRect(45+i*62,215-h,42,h);\n    ctx.fillStyle='#333'; ctx.font='13px sans-serif';\n    ctx.fillText(d.label,58+i*62,233);\n    ctx.fillText(d.value,56+i*62,207-h);\n  });\n</script>",
   "check": "title\\s*=\\s*['\\\"](?!わたしのデータ)[^'\\\"]+['\\\"]",
   "hint": "ヒント：titleを自分のテーマに変え、dataに {label:'D',value:..} などを追加して5件以上にします。",
   "steps": [
    "見本のグラフを見る",
    "テーマとデータを決める",
    "データとタイトルを変更する",
    "伝わる作品になっているか確認する"
   ],
   "quiz": {
    "q": "最大値で割って高さを決める理由は？",
    "options": [
     "色を決めるため",
     "どんなデータでも画面に収めるため",
     "棒を消すため"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」可視化",
   "fun": "自由チャレンジ：「データ可視化作品」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-81",
   "num": 81,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "線形探索を可視化する",
   "guide": "ナビ「情報Iのアルゴリズムを画面で見てみましょう。線形探索は、先頭から1つずつ調べる素直な探し方です。調べた回数を数えてみましょう。」",
   "mission": "ミッション：見つからなかった場合に「ありませんでした」と表示しましょう",
   "chips": [
    "線形探索",
    "アルゴリズム",
    "回数",
    "情報I"
   ],
   "file": "index.html",
   "code": "<p>探す数：<input id=\"target\" type=\"number\" value=\"42\"></p>\n<button id=\"search\">探す</button>\n<p id=\"out\"></p>\n<script>\n  const data=[15,8,23,42,7,31,56,19];\n  document.getElementById('search').onclick=()=>{\n    const target=Number(document.getElementById('target').value);\n    let found=-1, count=0;\n    for(let i=0;i<data.length;i++){\n      count=count+1;\n      if(data[i]===target){ found=i; break; }\n    }\n    const out=document.getElementById('out');\n    if(found>=0) out.textContent=(found+1)+'番目にありました（'+count+'回調べた）';\n    // ここで見つからない場合を表示しよう\n  };\n</script>",
   "check": "found\\s*<\\s*0[\\s\\S]*ありませんでした|else[\\s\\S]{0,80}ありませんでした",
   "hint": "ヒント：else out.textContent='ありませんでした（'+count+'回調べた）'; を追加します。",
   "steps": [
    "42を探して回数を見る",
    "先頭から調べる流れを読む",
    "見つからない場合を追加する",
    "無い数でも試す"
   ],
   "quiz": {
    "q": "線形探索の調べ方は？",
    "options": [
     "真ん中から半分ずつ",
     "ランダムに",
     "先頭から順に1つずつ"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「線形探索を可視化する」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-82",
   "num": 82,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "二分探索を可視化する",
   "guide": "ナビ「並んでいるデータなら、真ん中を見て半分ずつ絞る二分探索が速いです。範囲が狭まる様子を表示してみましょう。」",
   "mission": "ミッション：探す数を77に変えて、調べた回数が線形探索より少ないことを確認し、結果に回数も表示しましょう",
   "chips": [
    "二分探索",
    "範囲",
    "効率",
    "情報I"
   ],
   "file": "index.html",
   "code": "<button id=\"search\">77を探す</button>\n<p id=\"out\"></p>\n<script>\n  const data=[3,8,15,23,31,42,56,64,77,90];\n  document.getElementById('search').onclick=()=>{\n    const target=42;\n    let left=0, right=data.length-1, count=0, found=-1;\n    while(left<=right){\n      const mid=Math.floor((left+right)/2);\n      count=count+1;\n      if(data[mid]===target){ found=mid; break; }\n      if(data[mid]<target) left=mid+1; else right=mid-1;\n    }\n    document.getElementById('out').textContent=\n      found>=0 ? (found+1)+'番目にありました' : 'ありませんでした';\n  };\n</script>",
   "check": "target\\s*=\\s*77[\\s\\S]*count",
   "hint": "ヒント：const target=77; に変え、表示に +'（'+count+'回調べた）' を足します。",
   "steps": [
    "42を探して結果を見る",
    "leftとrightが狭まる流れを読む",
    "77に変えて回数を表示する",
    "回数が少ないことを確認する"
   ],
   "quiz": {
    "q": "二分探索が使える条件は？",
    "options": [
     "データが並んでいること",
     "データが少ないこと",
     "色が付いていること"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「二分探索を可視化する」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-83",
   "num": 83,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "バブルソートを可視化する",
   "guide": "ナビ「並べ替えの基本、バブルソートです。隣同士を比べて、逆なら入れ替える。これを繰り返すと小さい順になります。」",
   "mission": "ミッション：入れ替えの回数を数えて、結果と一緒に表示しましょう",
   "chips": [
    "バブルソート",
    "入れ替え",
    "並べ替え",
    "情報I"
   ],
   "file": "index.html",
   "code": "<button id=\"sort\">並べ替える</button>\n<p id=\"out\">5, 2, 8, 1, 9, 3</p>\n<script>\n  document.getElementById('sort').onclick=()=>{\n    const data=[5,2,8,1,9,3];\n    // ここで入れ替え回数を数える変数を用意しよう\n    for(let i=0;i<data.length;i++){\n      for(let j=0;j<data.length-1-i;j++){\n        if(data[j]>data[j+1]){\n          const tmp=data[j]; data[j]=data[j+1]; data[j+1]=tmp;\n        }\n      }\n    }\n    document.getElementById('out').textContent=data.join(', ');\n  };\n</script>",
   "check": "swap\\w*\\s*=\\s*swap\\w*\\s*\\+\\s*1|count\\w*\\s*=\\s*count\\w*\\s*\\+\\s*1",
   "hint": "ヒント：let swaps=0; を用意し、入れ替えの中で swaps=swaps+1; として、表示に回数を足します。",
   "steps": [
    "並べ替え結果を見る",
    "隣同士の比較を読む",
    "入れ替え回数を数える",
    "回数も表示されるか確認する"
   ],
   "quiz": {
    "q": "バブルソートで比べるのは？",
    "options": [
     "最初と最後",
     "隣り合う2つ",
     "全部同時"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「バブルソートを可視化する」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-84",
   "num": 84,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "選択ソートと回数比較",
   "guide": "ナビ「選択ソートは、最小値を探して先頭と入れ替える方法です。比べる回数を数えると、方法による違いが見えてくります。」",
   "mission": "ミッション：比較回数を表示し、データ数を増やしたときの増え方を確かめられるようにしましょう",
   "chips": [
    "選択ソート",
    "比較回数",
    "効率",
    "情報I"
   ],
   "file": "index.html",
   "code": "<button id=\"sort\">並べ替える</button>\n<p id=\"out\"></p>\n<script>\n  document.getElementById('sort').onclick=()=>{\n    const data=[5,2,8,1,9,3,7,4];\n    let compares=0;\n    for(let i=0;i<data.length;i++){\n      let minIndex=i;\n      for(let j=i+1;j<data.length;j++){\n        // ここで比較回数を数えよう\n        if(data[j]<data[minIndex]) minIndex=j;\n      }\n      const tmp=data[i]; data[i]=data[minIndex]; data[minIndex]=tmp;\n    }\n    document.getElementById('out').textContent=data.join(', ');\n  };\n</script>",
   "check": "compares\\s*=\\s*compares\\s*\\+\\s*1[\\s\\S]*compares",
   "hint": "ヒント：内側の繰り返しで compares=compares+1; し、表示に +'（比較'+compares+'回）' を足します。",
   "steps": [
    "並べ替え結果を見る",
    "最小値を探す流れを読む",
    "比較回数を数えて表示する",
    "データ数を変えて回数を比べる"
   ],
   "quiz": {
    "q": "選択ソートの考え方は？",
    "options": [
     "隣同士を入れ替える",
     "半分に分ける",
     "最小値を探して先頭へ置く"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「選択ソートと回数比較」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-85",
   "num": 85,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "乱数シミュレーション（サイコロ）",
   "guide": "ナビ「シミュレーションは、試行をたくさん繰り返して傾向を見る方法です。サイコロを1000回振って、出目の割合を調べよう。」",
   "mission": "ミッション：試行回数を10000回に増やして、割合が6分の1に近づくか確かめよう",
   "chips": [
    "シミュレーション",
    "乱数",
    "試行",
    "割合"
   ],
   "file": "index.html",
   "code": "<button id=\"run\">サイコロを振る</button>\n<div id=\"out\"></div>\n<script>\n  document.getElementById('run').onclick=()=>{\n    const trials=1000;\n    const counts=[0,0,0,0,0,0];\n    for(let i=0;i<trials;i++){\n      const dice=Math.floor(Math.random()*6);\n      counts[dice]=counts[dice]+1;\n    }\n    document.getElementById('out').innerHTML=\n      counts.map((c,i)=>(i+1)+'の目：'+c+'回（'+(c/trials*100).toFixed(1)+'%）').join('<br>');\n  };\n</script>",
   "check": "trials\\s*=\\s*10000",
   "hint": "ヒント：const trials=10000; に変更します。割合が約16.7%に近づくはずです。",
   "steps": [
    "1000回振って割合を見る",
    "乱数の作り方を読む",
    "試行回数を10000にする",
    "割合の近づき方を比べる"
   ],
   "quiz": {
    "q": "試行回数を増やすと割合は？",
    "options": [
     "理論値に近づく",
     "必ず同じになる",
     "0に近づく"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「乱数シミュレーション（サイコロ）」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-86",
   "num": 86,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "モンテカルロ法で円周率",
   "guide": "ナビ「ランダムな点を打って、円の中に入った割合から円周率を求めるモンテカルロ法です。情報Iのシミュレーションの代表例ですね。」",
   "mission": "ミッション：点を10000個に増やして、円周率の近似が3.14に近づくか確かめよう",
   "chips": [
    "モンテカルロ法",
    "円周率",
    "近似",
    "シミュレーション"
   ],
   "file": "index.html",
   "code": "<button id=\"run\">計算する</button>\n<p id=\"out\"></p>\n<script>\n  document.getElementById('run').onclick=()=>{\n    const points=1000;\n    let inside=0;\n    for(let i=0;i<points;i++){\n      const x=Math.random(), y=Math.random();\n      if(x*x+y*y<=1) inside=inside+1;\n    }\n    const pi=inside/points*4;\n    document.getElementById('out').textContent=\n      '円の中：'+inside+'/'+points+'　円周率の近似：'+pi.toFixed(3);\n  };\n</script>",
   "check": "points\\s*=\\s*10000",
   "hint": "ヒント：const points=10000; に変更します。何度か押してばらつきも見てみましょう。",
   "steps": [
    "1000点で近似を見る",
    "円の中の判定を読む",
    "10000点に増やす",
    "3.14への近づき方を確認する"
   ],
   "quiz": {
    "q": "x*x+y*y<=1 は何の判定？",
    "options": [
     "点の色",
     "点が円の中にあるか",
     "点の個数"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「モンテカルロ法で円周率」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-87",
   "num": 87,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "待ち行列シミュレーション",
   "guide": "ナビ「レジの列みたいな『待ち』もシミュレーションできます。客が来る速さと処理の速さで、列の長さがどう変わるか見てみましょう。」",
   "mission": "ミッション：処理できる人数を1分に2人から3人に増やして、列が短くなるか確かめよう",
   "chips": [
    "待ち行列",
    "モデル化",
    "シミュレーション",
    "情報I"
   ],
   "file": "index.html",
   "code": "<button id=\"run\">シミュレーション</button>\n<p id=\"out\"></p>\n<script>\n  document.getElementById('run').onclick=()=>{\n    let queue=0, maxQueue=0;\n    const servePerMin=2;\n    for(let minute=0;minute<60;minute++){\n      const arrivals=Math.floor(Math.random()*5);\n      queue=queue+arrivals;\n      queue=Math.max(0,queue-servePerMin);\n      if(queue>maxQueue) maxQueue=queue;\n    }\n    document.getElementById('out').textContent=\n      '60分後の列：'+queue+'人　最大の列：'+maxQueue+'人';\n  };\n</script>",
   "check": "servePerMin\\s*=\\s*3",
   "hint": "ヒント：const servePerMin=3; に変更します。何度か実行して比べましょう。",
   "steps": [
    "列の長さを見る",
    "到着と処理のモデルを読む",
    "処理人数を3人に増やす",
    "列の変化を比べる"
   ],
   "quiz": {
    "q": "このモデルで列が伸びるのはどんなとき？",
    "options": [
     "処理が速いとき",
     "客が来ないとき",
     "到着が処理より多いとき"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「待ち行列シミュレーション」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-88",
   "num": 88,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "感染拡大モデル風シミュレーション",
   "guide": "ナビ「うわさや感染症の広がりもモデル化できます。1人が何人に広げるかで、増え方が大きく変わることを確かめよう。」",
   "mission": "ミッション：広げる人数を1.5人から0.8人に減らして、増え方が止まるか確かめよう",
   "chips": [
    "モデル化",
    "指数的増加",
    "シミュレーション",
    "情報I"
   ],
   "file": "index.html",
   "code": "<button id=\"run\">シミュレーション</button>\n<div id=\"out\"></div>\n<script>\n  document.getElementById('run').onclick=()=>{\n    let infected=1;\n    const spread=1.5;\n    let html='';\n    for(let day=0;day<=10;day++){\n      html+=day+'日目：約'+Math.round(infected)+'人<br>';\n      infected=infected*spread;\n    }\n    document.getElementById('out').innerHTML=html;\n  };\n</script>",
   "check": "spread\\s*=\\s*0\\.8",
   "hint": "ヒント：const spread=0.8; に変更します。1より小さいと人数は減っていきます。",
   "steps": [
    "1.5倍ずつ増える様子を見る",
    "掛け算で増えるモデルを読む",
    "0.8に減らして実行する",
    "増え方の違いを比べる"
   ],
   "quiz": {
    "q": "spreadが1より小さいと人数は？",
    "options": [
     "減っていく",
     "増え続ける",
     "変わらない"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「感染拡大モデル風シミュレーション」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-89",
   "num": 89,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "組み合わせを試して最適化",
   "guide": "ナビ「予算の中で一番得な買い方を探すのもアルゴリズムです。全部の組み合わせを試す方法と、その限界を体験しましょう。」",
   "mission": "ミッション：商品を1つ追加して、組み合わせが増えても最良の組み合わせが見つかるか確かめよう",
   "chips": [
    "最適化",
    "全探索",
    "組み合わせ",
    "情報I"
   ],
   "file": "index.html",
   "code": "<button id=\"run\">最適な組み合わせを探す</button>\n<p id=\"out\"></p>\n<script>\n  const items=[\n    {name:'ノート',price:200,value:3},\n    {name:'ペン',price:150,value:2},\n    {name:'消しゴム',price:100,value:1},\n    {name:'定規',price:250,value:4}\n  ];\n  // ここに商品を1つ追加しよう\n  document.getElementById('run').onclick=()=>{\n    const budget=500;\n    let bestValue=-1, bestNames='';\n    for(let mask=0;mask<(1<<items.length);mask++){\n      let price=0,value=0,names=[];\n      items.forEach((item,i)=>{\n        if(mask&(1<<i)){ price+=item.price; value+=item.value; names.push(item.name); }\n      });\n      if(price<=budget && value>bestValue){ bestValue=value; bestNames=names.join('、'); }\n    }\n    document.getElementById('out').textContent='最良：'+bestNames+'（価値'+bestValue+'）';\n  };\n</script>",
   "check": "items\\.push\\(\\s*\\{\\s*name\\s*:\\s*['\\\"][^'\\\"]+['\\\"]\\s*,\\s*price\\s*:\\s*\\d+\\s*,\\s*value\\s*:\\s*\\d+\\s*\\}\\s*\\)",
   "hint": "ヒント：items.push({name:'コンパス',price:300,value:5}); のように追加します。",
   "steps": [
    "最良の組み合わせを見る",
    "全組み合わせを試す仕組みを読む",
    "商品を追加する",
    "結果が変わるか確認する"
   ],
   "quiz": {
    "q": "商品が1つ増えると組み合わせの数は？",
    "options": [
     "1つ増える",
     "2倍になる",
     "変わらない"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「組み合わせを試して最適化」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-90",
   "num": 90,
   "chapter": "章11 情報I・アルゴリズムをWebで",
   "title": "情報Iまとめ作品（データ分析レポート）",
   "guide": "ナビ「章11のまとめです。データを集計してグラフにし、考察を添えたレポートページを作ろう。情報Iの学びが形になります。」",
   "mission": "ミッション：自分のテーマのデータに差し替えて、考察文も自分の言葉に書き換えよう",
   "chips": [
    "総合",
    "レポート",
    "考察",
    "情報I"
   ],
   "file": "index.html",
   "code": "<h2 id=\"title\">テーマ：クラス読書調査</h2>\n<canvas id=\"cv\" width=\"360\" height=\"220\" style=\"background:#fff;border:1px solid #ddd;border-radius:12px\"></canvas>\n<p id=\"note\">考察：月に5冊以上読む人が一番多かった。</p>\n<script>\n  const data=[\n    {label:'0冊',value:4},{label:'1-2冊',value:9},\n    {label:'3-4冊',value:12},{label:'5冊以上',value:15}\n  ];\n  // ここでテーマ・データ・考察を自分のものに変えよう\n  const ctx=document.getElementById('cv').getContext('2d');\n  const max=Math.max(...data.map(d=>d.value));\n  data.forEach((d,i)=>{\n    const h=d.value/max*150;\n    ctx.fillStyle='#0ea5e9';\n    ctx.fillRect(40+i*80,185-h,52,h);\n    ctx.fillStyle='#333';\n    ctx.fillText(d.label,46+i*80,203);\n    ctx.fillText(d.value,60+i*80,177-h);\n  });\n</script>",
   "check": "テーマ：(?!クラス読書調査)[^<]+",
   "hint": "ヒント：h2のテーマ、dataの値、考察文を自分のテーマに合わせて書き換えます。",
   "steps": [
    "レポートの形を見る",
    "テーマを決める",
    "データと考察を書き換える",
    "伝わるレポートか確認する"
   ],
   "quiz": {
    "q": "データ分析レポートで大切なのは？",
    "options": [
     "数字だけ並べる",
     "考察だけ書く",
     "グラフと考察をセットで示す"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」",
   "fun": "自由チャレンジ：「情報Iまとめ作品（データ分析レポート）」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-91",
   "num": 91,
   "chapter": "章12 総合作品・発表",
   "title": "卒業制作の企画を立てる",
   "guide": "ナビ「最後の章は卒業制作です。まずは企画。誰のために、何を解決するアプリか、を言葉にするところから始めよう。」",
   "mission": "ミッション：企画書の3項目（対象・困りごと・解決方法）を自分の企画に書き換えよう",
   "chips": [
    "企画",
    "卒業制作",
    "対象",
    "課題"
   ],
   "file": "index.html",
   "code": "<style> section{background:#f5f9ff;border-radius:14px;padding:18px;margin:12px 0} </style>\n<h1>卒業制作 企画書</h1>\n<section><h2>対象</h2><p id=\"target\">クラスのみんな</p></section>\n<section><h2>困りごと</h2><p id=\"problem\">提出物の期限を忘れてしまう</p></section>\n<section><h2>解決方法</h2><p id=\"solution\">期限が近い順に並ぶ提出物リストアプリ</p></section>\n<!-- 上の3項目を自分の企画に書き換えよう -->",
   "check": "id=[\\\"']target[\\\"']>(?!クラスのみんな<)[^<]+",
   "hint": "ヒント：対象・困りごと・解決方法の文を、自分の作りたいアプリに合わせて書き換えます。",
   "steps": [
    "企画書の形を見る",
    "作りたいアプリを決める",
    "3項目を書き換える",
    "人に説明できるか確認する"
   ],
   "quiz": {
    "q": "企画で最初に決めるとよいのは？",
    "options": [
     "誰の何を解決するか",
     "色の細部",
     "フォントの種類"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「卒業制作の企画を立てる」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-92",
   "num": 92,
   "chapter": "章12 総合作品・発表",
   "title": "画面設計図を作る",
   "guide": "ナビ「作る前に画面の設計図を描こう。どこに何を置くか決めておくと、実装がずっと楽になります。」",
   "mission": "ミッション：自分のアプリに合わせて、画面の部品を2つ以上追加しましょう",
   "chips": [
    "画面設計",
    "レイアウト",
    "設計図",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<style>\n  .screen{border:2px solid #94a3b8;border-radius:16px;padding:16px;max-width:360px}\n  .part{background:#e2e8f0;border-radius:10px;padding:14px;margin:10px 0;text-align:center}\n</style>\n<div class=\"screen\">\n  <div class=\"part\">タイトル</div>\n  <div class=\"part\">入力欄</div>\n  <div class=\"part\">ボタン</div>\n  <!-- ここに部品を追加しよう -->\n</div>",
   "check": "class=[\\\"']part[\\\"'][^<]*<[^>]*>[\\s\\S]*class=[\\\"']part[\\\"'][\\s\\S]*class=[\\\"']part[\\\"'][\\s\\S]*class=[\\\"']part[\\\"'][\\s\\S]*class=[\\\"']part[\\\"']",
   "hint": "ヒント：<div class='part'>一覧表示</div> のような部品を2つ以上追加します。",
   "steps": [
    "設計図の形を見る",
    "必要な部品を書き出す",
    "部品を追加する",
    "画面の流れを確認する"
   ],
   "quiz": {
    "q": "画面設計図を先に作る利点は？",
    "options": [
     "コードが自動で書ける",
     "実装の迷いが減る",
     "色が決まる"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「画面設計図を作る」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-93",
   "num": 93,
   "chapter": "章12 総合作品・発表",
   "title": "データ設計をする",
   "guide": "ナビ「アプリが扱うデータの形を決めよう。1件分のデータにどんな項目が要るか、オブジェクトで表す練習です。」",
   "mission": "ミッション：自分のアプリのデータ項目を4つ以上に増やして、例を2件表示しましょう",
   "chips": [
    "データ設計",
    "オブジェクト",
    "配列",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<div id=\"out\"></div>\n<script>\n  const items=[\n    {title:'数学プリント',due:'2027-01-15',done:false},\n    {title:'英語単語テスト',due:'2027-01-16',done:true}\n  ];\n  // ここで項目を増やしたり、自分のデータに変えよう\n  document.getElementById('out').innerHTML=\n    items.map(item=>item.title+'（期限：'+item.due+'）'+(item.done?' 完了':'')).join('<br>');\n</script>",
   "check": "\\{\\s*\\w+\\s*:[^}]*,\\s*\\w+\\s*:[^}]*,\\s*\\w+\\s*:[^}]*,\\s*\\w+\\s*:",
   "hint": "ヒント：{title:...,due:...,done:...,priority:'高'} のように4つ目の項目を足します。",
   "steps": [
    "データの表示を見る",
    "必要な項目を考える",
    "項目を追加する",
    "表示にも反映するか確認する"
   ],
   "quiz": {
    "q": "データ設計で決めるのは？",
    "options": [
     "画面の色",
     "ボタンの大きさ",
     "1件に持たせる項目"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「データ設計をする」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-94",
   "num": 94,
   "chapter": "章12 総合作品・発表",
   "title": "土台の画面を作る",
   "guide": "ナビ「設計ができたら土台を作ろう。タイトル・入力・一覧の骨組みをHTMLとCSSで用意します。」",
   "mission": "ミッション：アプリ名を自分のタイトルに変え、説明文も追加しましょう",
   "chips": [
    "土台",
    "HTML",
    "CSS",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<style>\n  body{font-family:sans-serif}\n  .app{max-width:480px;margin:auto;background:#f8fafc;border-radius:18px;padding:24px}\n  h1{color:#2563eb}\n</style>\n<div class=\"app\">\n  <h1 id=\"app-title\">わたしのアプリ</h1>\n  <!-- ここに説明文を追加しよう -->\n  <input id=\"input\" placeholder=\"入力してください\">\n  <button id=\"add\">追加</button>\n  <ul id=\"list\"></ul>\n</div>",
   "check": "id=[\\\"']app-title[\\\"']>(?!わたしのアプリ<)[^<]+",
   "hint": "ヒント：h1の中身を自分のアプリ名に変え、<p>説明文</p> を追加します。",
   "steps": [
    "土台の画面を見る",
    "アプリ名を決める",
    "タイトルと説明を変更する",
    "見た目を確認する"
   ],
   "quiz": {
    "q": "土台作りで先に用意するのは？",
    "options": [
     "画面の骨組み",
     "細かいアニメーション",
     "発表原稿"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「土台の画面を作る」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-95",
   "num": 95,
   "chapter": "章12 総合作品・発表",
   "title": "中心機能を実装する",
   "guide": "ナビ「アプリの心臓部、中心機能を実装しましょう。追加して一覧に出す、という基本の流れを完成させます。」",
   "mission": "ミッション：空の入力では追加されないようにチェックを入れよう",
   "chips": [
    "中心機能",
    "追加",
    "一覧",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<input id=\"input\" placeholder=\"項目を入力\">\n<button id=\"add\">追加</button>\n<ul id=\"list\"></ul>\n<script>\n  const items=[];\n  const input=document.getElementById('input'), list=document.getElementById('list');\n  function show(){ list.innerHTML=items.map(i=>'<li>'+i+'</li>').join(''); }\n  document.getElementById('add').onclick=()=>{\n    // ここで空チェックを追加しよう\n    items.push(input.value);\n    input.value='';\n    show();\n  };\n</script>",
   "check": "input\\.value\\s*===?\\s*['\\\"]['\\\"][\\s\\S]{0,60}return",
   "hint": "ヒント：if(input.value==='') return; を追加処理の最初に書きます。",
   "steps": [
    "追加して一覧に出るのを確認する",
    "空のまま追加してみる",
    "空チェックを追加する",
    "両方の場合を確認する"
   ],
   "quiz": {
    "q": "空チェックを入れる理由は？",
    "options": [
     "速くするため",
     "意味のないデータを防ぐため",
     "色を変えるため"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「中心機能を実装する」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-96",
   "num": 96,
   "chapter": "章12 総合作品・発表",
   "title": "保存と読み出しを付ける",
   "guide": "ナビ「作ったデータを保存できれば、アプリとして使えるようになります。localStorageで保存と読み出しを付けよう。」",
   "mission": "ミッション：削除ボタンを付けて、消した結果も保存されるようにしましょう",
   "chips": [
    "保存",
    "読み出し",
    "削除",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<input id=\"input\" placeholder=\"項目を入力\">\n<button id=\"add\">追加</button>\n<ul id=\"list\"></ul>\n<script>\n  let items=JSON.parse(localStorage.getItem('gakucode-final')||'[]');\n  const input=document.getElementById('input'), list=document.getElementById('list');\n  function save(){ localStorage.setItem('gakucode-final',JSON.stringify(items)); }\n  function show(){\n    list.innerHTML=items.map((item,i)=>'<li>'+item+'</li>').join('');\n    // ここで削除ボタンを付けよう\n  }\n  document.getElementById('add').onclick=()=>{\n    if(input.value==='') return;\n    items.push(input.value); input.value='';\n    save(); show();\n  };\n  show();\n</script>",
   "check": "削除[\\s\\S]*splice| splice[\\s\\S]*削除",
   "hint": "ヒント：各項目に <button data-i='番号'>削除</button> を付け、クリックで items.splice(番号,1); save(); show(); とします。",
   "steps": [
    "追加して再実行し、残るか確認する",
    "saveと読み出しの流れを読む",
    "削除ボタンを追加する",
    "消した結果が保存されるか確認する"
   ],
   "quiz": {
    "q": "splice(i,1) は何をする？",
    "options": [
     "末尾に追加する",
     "並べ替える",
     "i番目を1つ取り除く"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「保存と読み出しを付ける」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-97",
   "num": 97,
   "chapter": "章12 総合作品・発表",
   "title": "テストして直す",
   "guide": "ナビ「作ったらテストです。想定外の入力でも壊れないか確かめて、見つけた問題を直す。これが品質を上げる作業ですね。」",
   "mission": "ミッション：テスト項目を3つ以上書き出し、実際に試して結果を記録しましょう",
   "chips": [
    "テスト",
    "品質",
    "確認",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<style> .case{background:#fff7e6;border-radius:10px;padding:12px;margin:8px 0} </style>\n<h2>テスト記録</h2>\n<div class=\"case\">テスト1：普通に入力して追加できる → 結果：OK</div>\n<!-- ここにテスト項目を追加しよう -->",
   "check": "テスト2[\\s\\S]*テスト3",
   "hint": "ヒント：<div class='case'>テスト2：空入力で追加されない → 結果：</div> のように追加し、実際に試して結果を書きます。",
   "steps": [
    "テスト記録の形を見る",
    "試すべき場面を書き出す",
    "項目を追加して実際に試す",
    "問題があれば直して記録する"
   ],
   "quiz": {
    "q": "テストで確かめるとよいのは？",
    "options": [
     "想定外の入力でも壊れないか",
     "色が好みかだけ",
     "コードの行数"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「テストして直す」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-98",
   "num": 98,
   "chapter": "章12 総合作品・発表",
   "title": "見た目と使いやすさを磨く",
   "guide": "ナビ「機能ができたら仕上げです。余白・色・文字の大きさを整えて、誰でも使いやすくしましょう。」",
   "mission": "ミッション：ボタンと入力欄を大きくして押しやすくし、テーマカラーを決めよう",
   "chips": [
    "仕上げ",
    "CSS",
    "使いやすさ",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<style>\n  body{font-family:sans-serif}\n  .app{max-width:480px;margin:auto;padding:20px}\n  input{padding:8px}\n  button{padding:8px 14px}\n  /* ここで大きさと色を調整しよう */\n</style>\n<div class=\"app\">\n  <h1>わたしのアプリ</h1>\n  <input placeholder=\"入力してください\">\n  <button>追加</button>\n</div>",
   "check": "button\\s*\\{[^}]*padding\\s*:\\s*(1[2-9]|2\\d)px",
   "hint": "ヒント：inputとbuttonのpaddingを12px以上にし、buttonにbackgroundとcolorを設定します。",
   "steps": [
    "今の見た目を見る",
    "押しにくい所を探す",
    "大きさと色を調整する",
    "使いやすくなったか確認する"
   ],
   "quiz": {
    "q": "ボタンを大きくする利点は？",
    "options": [
     "データが増える",
     "押し間違いが減る",
     "速くなる"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「見た目と使いやすさを磨く」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-99",
   "num": 99,
   "chapter": "章12 総合作品・発表",
   "title": "発表ページを作る",
   "guide": "ナビ「発表用のページを作ろう。アプリの紹介・工夫した点・使い方をまとめると、聞く人に伝わりやすいです。」",
   "mission": "ミッション：工夫した点を2つ以上リストで紹介しましょう",
   "chips": [
    "発表",
    "紹介",
    "工夫",
    "卒業制作"
   ],
   "file": "index.html",
   "code": "<style> section{background:#f5f9ff;border-radius:14px;padding:18px;margin:12px 0} </style>\n<h1>卒業作品 発表</h1>\n<section><h2>アプリ紹介</h2><p>提出物の期限を管理できるアプリです。</p></section>\n<section><h2>工夫した点</h2>\n  <!-- ここに工夫のリストを追加しよう -->\n</section>\n<section><h2>使い方</h2><p>入力して追加ボタンを押すだけです。</p></section>",
   "check": "<li>[^<]+</li>[\\s\\S]*<li>[^<]+</li>",
   "hint": "ヒント：<ul><li>期限順に並ぶ</li><li>保存できる</li></ul> のようなリストを追加します。",
   "steps": [
    "発表ページの構成を見る",
    "工夫した点を思い出す",
    "リストで紹介する",
    "伝わりやすさを確認する"
   ],
   "quiz": {
    "q": "発表で伝わるとよいのは？",
    "options": [
     "コード全部の読み上げ",
     "行数だけ",
     "工夫した点と理由"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「発表ページを作る」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "web-100",
   "num": 100,
   "chapter": "章12 総合作品・発表",
   "title": "卒業作品を発表・振り返る",
   "guide": "ナビ「Webコース100レッスンの最後です。作品を発表して、学んだことを振り返ろう。ここまで来たことがすごいことです。」",
   "mission": "ミッション：振り返り文を自分の言葉で書き、次に作りたいものも追加しましょう",
   "chips": [
    "発表",
    "振り返り",
    "卒業",
    "まとめ"
   ],
   "file": "index.html",
   "code": "<style> section{background:#eefbf0;border-radius:14px;padding:18px;margin:12px 0} </style>\n<h1>卒業作品</h1>\n<section><h2>作品</h2><p id=\"work\">提出物リストアプリ</p></section>\n<section><h2>振り返り</h2><p id=\"review\">ここに振り返りを書こう</p></section>\n<section><h2>次に作りたいもの</h2><p id=\"next\">ここに書こう</p></section>\n<!-- 振り返りと次に作りたいものを自分の言葉に書き換えよう -->",
   "check": "id=[\\\"']review[\\\"']>(?!ここに振り返りを書こう<)[^<]{10,}<[\\s\\S]*id=[\\\"']next[\\\"']>(?!ここに書こう<)[^<]+<",
   "hint": "ヒント：振り返りは10文字以上で、学んだことや難しかったことを書き、次に作りたいものも具体的に書きます。",
   "steps": [
    "発表ページを見る",
    "学んだことを思い出す",
    "振り返りを書く",
    "次の目標を決める"
   ],
   "quiz": {
    "q": "振り返りをする目的は？",
    "options": [
     "学びを次に活かすため",
     "作品を消すため",
     "点数を上げるため"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「卒業作品を発表・振り返る」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  }
 ],
 "py": [
  {
   "id": "py-1",
   "num": 1,
   "chapter": "章1 Pythonの基礎",
   "title": "printで表示",
   "guide": "ナビです。Pythonは、書いた命令を上から順に実行してくれます。画面に文字や数字を出す命令が print() ですね。まずは実行して、表示のされ方を確かめよう。",
   "mission": "ミッション：3行目を print(\"プログラミング、はじめよう\") に書き換えて、自分の言葉を表示しましょう",
   "chips": [
    "print",
    "文字列",
    "実行"
   ],
   "file": "main.py",
   "code": "print(\"こんにちは\")\nprint(2026)\nprint(\"ここを書き換えてね\")",
   "check": "print\\(\\s*[\"\\']プログラミング、はじめよう[\"\\']\\s*\\)",
   "hint": "ヒント：文字は \" \" で囲むのが約束。囲み忘れるとエラーになります。",
   "steps": [
    "そのまま実行して、3行表示されることを確認する",
    "3行目の文字をミッションの文に書き換える",
    "もう一度実行して表示が変わったか見る"
   ],
   "quiz": {
    "q": "文字を表示するとき、printの中の文字はどう書く？",
    "options": [
     "そのまま書く",
     "\" \" で囲む",
     "# を付ける"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」基礎",
   "fun": "自由チャレンジ：「printで表示」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-2",
   "num": 2,
   "chapter": "章1 Pythonの基礎",
   "title": "変数を使う",
   "guide": "ナビです。変数は、数字や文字を入れておく名前付きの箱です。name = \"あおい\" と書くと、name と書くたびに中身を取り出せるのです。箱の中身を変えると、表示も変わります。",
   "mission": "ミッション：age の値を 15 に書き換えて、表示される年齢を変えましょう",
   "chips": [
    "変数",
    "代入",
    "= の意味"
   ],
   "file": "main.py",
   "code": "name = \"あおい\"\nage = 14\nprint(name, \"さんは\", age, \"歳です\")",
   "check": "age\\s*=\\s*15\\b",
   "hint": "ヒント：= は「等しい」ではなく「右の値を左の箱に入れる」という意味です。",
   "steps": [
    "実行して表示を確認する",
    "age = 14 の 14 を 15 に変える",
    "実行して表示が変わるか確かめる"
   ],
   "quiz": {
    "q": "age = 15 の = の意味は？",
    "options": [
     "ageと15が等しいか調べる",
     "ageを消す",
     "15をageという箱に入れる"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」基礎",
   "fun": "自由チャレンジ：「変数を使う」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-3",
   "num": 3,
   "chapter": "章1 Pythonの基礎",
   "title": "入力を受け取る",
   "guide": "ナビです。本当のプログラムでは input() でキーボードから入力を受け取ります。でもこの画面では入力ができないから、変数に「入力されたつもりの値」を入れて練習しましょう。考え方は同じです。",
   "mission": "ミッション：favorite の値を \"サッカー\" に書き換えて、好きなものを変えましょう",
   "chips": [
    "入力",
    "変数で代用",
    "文字列"
   ],
   "file": "main.py",
   "code": "# 本来はキーボードから入力を受け取る\nfavorite = \"音楽\"\nprint(\"好きなものは\", favorite, \"ですね\")",
   "check": "favorite\\s*=\\s*[\"\\']サッカー[\"\\']",
   "hint": "ヒント：書き換えるのは2行目の \"音楽\" の部分だけ。printの行はそのままでOK。",
   "steps": [
    "実行して表示を確認する",
    "favorite の値を サッカー に変える",
    "表示が自動で変わることを確かめる"
   ],
   "quiz": {
    "q": "input() は何をする命令？",
    "options": [
     "キーボードから入力を受け取る",
     "画面に表示する",
     "計算する"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」基礎",
   "fun": "自由チャレンジ：「入力を受け取る」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-4",
   "num": 4,
   "chapter": "章1 Pythonの基礎",
   "title": "条件で分ける",
   "guide": "ナビです。if を使うと「もし〜なら」と条件で動きを分けられます。score が60以上なら合格、そうでなければもう少し、という分け方ですね。条件の書き方に注目して実行しましょう。",
   "mission": "ミッション：score を 45 に書き換えて、「もう少し！」と表示されるようにしましょう",
   "chips": [
    "if",
    "else",
    "比較"
   ],
   "file": "main.py",
   "code": "score = 80\nif score >= 60:\n    print(\"合格です\")\nelse:\n    print(\"もう少し！\")",
   "check": "score\\s*=\\s*45\\b",
   "hint": "ヒント：>= は「以上」という意味。45は60未満だから else の方へ進むよ。",
   "steps": [
    "実行して「合格です」が出るのを確認する",
    "score を 45 に変える",
    "実行して表示が切り替わるか見る",
    "60ちょうどにするとどちらになるか試す"
   ],
   "quiz": {
    "q": "score >= 60 はどんな意味？",
    "options": [
     "scoreが60より小さい",
     "scoreが60以上",
     "scoreが60と等しいだけ"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」基礎",
   "fun": "自由チャレンジ：「条件で分ける」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-5",
   "num": 5,
   "chapter": "章1 Pythonの基礎",
   "title": "繰り返す",
   "guide": "ナビです。同じことを何回もやるなら for の繰り返しですね。range(5) は 0,1,2,3,4 の5回分を表します。i の値が1回ごとに変わるのを見てみましょう。",
   "mission": "ミッション：range(5) を range(10) に書き換えて、10回表示させよう",
   "chips": [
    "for",
    "range",
    "繰り返し"
   ],
   "file": "main.py",
   "code": "for i in range(5):\n    print(i, \"回目のこんにちは\")",
   "check": "range\\(\\s*10\\s*\\)",
   "hint": "ヒント：range(10) は 0 から 9 までの10回。最後の数字が9になる理由も考えてみて。",
   "steps": [
    "実行して5回表示されるのを確認する",
    "range(5) を range(10) に変える",
    "0〜9の10回表示されるか確かめる"
   ],
   "quiz": {
    "q": "range(3) で i はどんな順に変わる？",
    "options": [
     "1,2,3",
     "3,2,1",
     "0,1,2"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」基礎",
   "fun": "自由チャレンジ：「繰り返す」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-6",
   "num": 6,
   "chapter": "章1 Pythonの基礎",
   "title": "数当てゲーム",
   "guide": "ナビです。章1のまとめに数当てゲームを作りましょう。当たりの数字と予想を比べて、大きいか小さいかヒントを出す仕組みです。条件分岐が3つに分かれているところがポイントですね。",
   "mission": "ミッション：guess を 7 に書き換えて、「当たり！」と表示させよう",
   "chips": [
    "if/elif/else",
    "ゲーム",
    "比較"
   ],
   "file": "main.py",
   "code": "answer = 7\nguess = 5\nif guess == answer:\n    print(\"当たり！\")\nelif guess < answer:\n    print(\"もっと大きいよ\")\nelse:\n    print(\"もっと小さいよ\")",
   "check": "guess\\s*=\\s*7\\b",
   "hint": "ヒント：== は「等しいか調べる」記号。= が1つだと代入になってしまうよ。",
   "steps": [
    "実行してヒントが出るのを確認する",
    "guess を 7 に変えて当たりを出す",
    "guess を 9 にするとどうなるか試す"
   ],
   "quiz": {
    "q": "「等しいか調べる」記号はどれ？",
    "options": [
     "==",
     "=",
     "=>"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「コンピュータとプログラミング」基礎",
   "fun": "自由チャレンジ：「数当てゲーム」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-7",
   "num": 7,
   "chapter": "章2 データの扱い",
   "title": "リスト",
   "guide": "ナビです。リストは、たくさんの値を1つの箱に順番に入れておける仕組みです。fruits[0] のように番号で取り出せるけど、番号は0から始まるのが約束ですね。",
   "mission": "ミッション：print(fruits[1]) の行の下に print(fruits[2]) を追加して、3つ目の果物も表示しましょう",
   "chips": [
    "リスト",
    "インデックス",
    "0から数える"
   ],
   "file": "main.py",
   "code": "fruits = [\"りんご\", \"みかん\", \"ぶどう\"]\nprint(fruits[0])\nprint(fruits[1])",
   "check": "print\\(\\s*fruits\\[\\s*2\\s*\\]\\s*\\)",
   "hint": "ヒント：3つ目は番号2。0,1,2 と数えるから、最後は「個数−1」になります。",
   "steps": [
    "実行して2つの果物が表示されるのを確認する",
    "print(fruits[2]) の行を追加する",
    "ぶどうが表示されるか確かめる"
   ],
   "quiz": {
    "q": "リストの2つ目の要素を取り出す番号は？",
    "options": [
     "2",
     "1",
     "0"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」基礎",
   "fun": "自由チャレンジ：「リスト」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-8",
   "num": 8,
   "chapter": "章2 データの扱い",
   "title": "辞書",
   "guide": "ナビです。辞書は「名前」と「値」をセットで覚える仕組みです。student[\"名前\"] のように、言葉を鍵にして値を取り出せるのです。名簿や設定の管理によく使います。",
   "mission": "ミッション：student に \"部活\": \"吹奏楽\" を追加して、print(student[\"部活\"]) で表示しましょう",
   "chips": [
    "辞書",
    "キー",
    "値"
   ],
   "file": "main.py",
   "code": "student = {\"名前\": \"あおい\", \"学年\": 2}\nprint(student[\"名前\"])\nprint(student[\"学年\"], \"年生\")",
   "check": "[\"\\']部活[\"\\']\\s*:\\s*[\"\\']吹奏楽[\"\\']",
   "hint": "ヒント：辞書の中は「キー: 値」をカンマで区切るよ。追加したら表示の行も足しましょう。",
   "steps": [
    "実行して名前と学年が表示されるのを確認する",
    "辞書に 部活 のセットを追加する",
    "print で部活も表示する"
   ],
   "quiz": {
    "q": "辞書から値を取り出すとき使うのは？",
    "options": [
     "番号",
     "順番",
     "キー（名前）"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」基礎",
   "fun": "自由チャレンジ：「辞書」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-9",
   "num": 9,
   "chapter": "章2 データの扱い",
   "title": "関数にまとめる",
   "guide": "ナビです。関数は、よく使う処理に名前を付けてまとめる仕組みです。def で作って、名前を呼ぶだけで何回でも使えるのです。あいさつ関数を呼び分けてみましょう。",
   "mission": "ミッション：greet(\"そら\") の行の下に greet(\"はる\") を追加して、3人目にもあいさつしましょう",
   "chips": [
    "def",
    "関数",
    "呼び出し"
   ],
   "file": "main.py",
   "code": "def greet(name):\n    print(\"こんにちは、\", name, \"さん\")\n\ngreet(\"あおい\")\ngreet(\"そら\")",
   "check": "greet\\(\\s*[\"\\']はる[\"\\']\\s*\\)",
   "hint": "ヒント：関数の中身は書き換えなくてOK。呼ぶ行を1行足すだけです。",
   "steps": [
    "実行して2人へのあいさつを確認する",
    "greet(\"はる\") を追加する",
    "3人分表示されるか確かめる"
   ],
   "quiz": {
    "q": "関数を作るキーワードは？",
    "options": [
     "def",
     "func",
     "make"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」基礎",
   "fun": "自由チャレンジ：「関数にまとめる」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-10",
   "num": 10,
   "chapter": "章2 データの扱い",
   "title": "文字列の操作",
   "guide": "ナビです。文字の並び（文字列）は、長さを数えたり、一部を取り出したり、くっつけたりできます。len() は文字数を教えてくれる命令ですね。",
   "mission": "ミッション：word を \"プログラミング\" に書き換えて、文字数が変わるのを確認しましょう",
   "chips": [
    "文字列",
    "len",
    "連結"
   ],
   "file": "main.py",
   "code": "word = \"パイソン\"\nprint(word, \"は\", len(word), \"文字です\")\nprint(word + \"大好き\")",
   "check": "word\\s*=\\s*[\"\\']プログラミング[\"\\']",
   "hint": "ヒント：+ で文字同士をくっつけられるよ。数字と文字は直接 + できないので注意。",
   "steps": [
    "実行して文字数を確認する",
    "word を プログラミング に変える",
    "文字数と連結の表示が変わるか見る"
   ],
   "quiz": {
    "q": "len(\"あいう\") の結果は？",
    "options": [
     "2",
     "3",
     "4"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」基礎",
   "fun": "自由チャレンジ：「文字列の操作」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-11",
   "num": 11,
   "chapter": "章2 データの扱い",
   "title": "データの集計",
   "guide": "ナビです。たくさんの数字を合計するときは、繰り返しで1つずつ足していくのが基本です。total という箱に少しずつためていくイメージですね。",
   "mission": "ミッション：scores に 95 を追加して、合計が変わるのを確認しましょう",
   "chips": [
    "合計",
    "for",
    "累積"
   ],
   "file": "main.py",
   "code": "scores = [80, 90, 70, 100]\ntotal = 0\nfor s in scores:\n    total = total + s\nprint(\"合計は\", total, \"点です\")",
   "check": "scores\\s*=\\s*\\[[^\\]]*95[^\\]]*\\]",
   "hint": "ヒント：リストの最後に , 95 と足すだけ。合計の計算は自動でやってくれるよ。",
   "steps": [
    "実行して合計340を確認する",
    "scores に 95 を追加する",
    "合計が435になるか確かめる"
   ],
   "quiz": {
    "q": "合計を求めるとき total の最初の値は？",
    "options": [
     "1",
     "空っぽでよい",
     "0"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」基礎",
   "fun": "自由チャレンジ：「データの集計」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-12",
   "num": 12,
   "chapter": "章2 データの扱い",
   "title": "成績集計",
   "guide": "ナビです。章2のまとめです。辞書のリストを使えば、名前と点数をセットで何人分も管理できるのです。繰り返しで全員分を表示してみましょう。",
   "mission": "ミッション：students に {\"名前\": \"はる\", \"点数\": 88} を追加して、3人分表示しましょう",
   "chips": [
    "辞書のリスト",
    "集計",
    "繰り返し"
   ],
   "file": "main.py",
   "code": "students = [\n    {\"名前\": \"あおい\", \"点数\": 92},\n    {\"名前\": \"そら\", \"点数\": 75},\n]\nfor st in students:\n    print(st[\"名前\"], \"さん:\", st[\"点数\"], \"点\")",
   "check": "[\"\\']はる[\"\\']\\s*,\\s*[\"\\']点数[\"\\']\\s*:\\s*88",
   "hint": "ヒント：2人目の行の終わりのカンマを忘れずに、同じ形で3人目を足しましょう。",
   "steps": [
    "実行して2人分が表示されるのを確認する",
    "はるさんのデータを追加する",
    "3人分表示されるか確かめる"
   ],
   "quiz": {
    "q": "名前と点数をセットで持つのに便利なのは？",
    "options": [
     "辞書",
     "print",
     "range"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」基礎",
   "fun": "自由チャレンジ：「成績集計」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-13",
   "num": 13,
   "chapter": "章3 アルゴリズム",
   "title": "最大・最小を探す",
   "guide": "ナビです。たくさんの数字から一番大きいものを探すには、1つずつ比べて「今のチャンピオン」を更新していきます。これがアルゴリズムの考え方の基本ですね。",
   "mission": "ミッション：print(\"最小は\", min(scores)) の行を追加して、最小値も表示しましょう",
   "chips": [
    "最大値",
    "比較",
    "max/min"
   ],
   "file": "main.py",
   "code": "scores = [72, 95, 68, 88, 91]\nbest = scores[0]\nfor s in scores:\n    if s > best:\n        best = s\nprint(\"最大は\", best, \"点です\")",
   "check": "print\\([^)]*min\\(\\s*scores\\s*\\)",
   "hint": "ヒント：Pythonには min() という便利な命令があります。max() と対になっているのです。",
   "steps": [
    "実行して最大95を確認する",
    "min(scores) を表示する行を追加する",
    "最小68が出るか確かめる"
   ],
   "quiz": {
    "q": "チャンピオン方式で最初に best に入れるのは？",
    "options": [
     "0",
     "最初の要素",
     "最後の要素"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」アルゴリズム",
   "fun": "自由チャレンジ：「最大・最小を探す」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-14",
   "num": 14,
   "chapter": "章3 アルゴリズム",
   "title": "線形探索",
   "guide": "ナビです。探し物は、端から1つずつ順番に確かめるのが線形探索です。見つかったら break で繰り返しを止めるのがポイントですね。",
   "mission": "ミッション：target を \"ぶどう\" に書き換えて、見つかる位置が変わるのを確認しましょう",
   "chips": [
    "探索",
    "break",
    "順番に調べる"
   ],
   "file": "main.py",
   "code": "fruits = [\"りんご\", \"みかん\", \"ぶどう\", \"なし\"]\ntarget = \"みかん\"\nfor i, f in enumerate(fruits):\n    if f == target:\n        print(target, \"は\", i, \"番目にありました\")\n        break",
   "check": "target\\s*=\\s*[\"\\']ぶどう[\"\\']",
   "hint": "ヒント：enumerate を使うと、番号 i と中身 f を同時に受け取れるよ。",
   "steps": [
    "実行して「1番目」と出るのを確認する",
    "target を ぶどう に変える",
    "「2番目」と出るか確かめる"
   ],
   "quiz": {
    "q": "break は何をする？",
    "options": [
     "繰り返しを最初に戻す",
     "1回飛ばす",
     "繰り返しを止める"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」アルゴリズム",
   "fun": "自由チャレンジ：「線形探索」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-15",
   "num": 15,
   "chapter": "章3 アルゴリズム",
   "title": "並べ替え",
   "guide": "ナビです。数字を小さい順に並べ替えるのがソートです。Pythonの sorted() を使えば一発だけど、元のリストは変わらないことに注意してね。",
   "mission": "ミッション：print(sorted(scores, reverse=True)) を追加して、大きい順にも表示しましょう",
   "chips": [
    "ソート",
    "sorted",
    "順序"
   ],
   "file": "main.py",
   "code": "scores = [72, 95, 68, 88, 91]\nprint(\"小さい順:\", sorted(scores))\nprint(\"元のまま:\", scores)",
   "check": "sorted\\(\\s*scores\\s*,\\s*reverse\\s*=\\s*True\\s*\\)",
   "hint": "ヒント：reverse=True を付けると逆向きになります。True の T は大文字ですね。",
   "steps": [
    "実行して小さい順を確認する",
    "reverse=True の行を追加する",
    "大きい順に並ぶか確かめる"
   ],
   "quiz": {
    "q": "sorted() は元のリストをどうする？",
    "options": [
     "変えずに新しいリストを返す",
     "書き換える",
     "消す"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」アルゴリズム",
   "fun": "自由チャレンジ：「並べ替え」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-16",
   "num": 16,
   "chapter": "章3 アルゴリズム",
   "title": "二分探索",
   "guide": "ナビです。並んでいるデータなら、真ん中を見て半分ずつ絞る二分探索が速いです。辞書を引くときの探し方と同じ考え方ですね。何回で見つかるか数えてみましょう。",
   "mission": "ミッション：target を 88 に書き換えて、少ない回数で見つかるのを確認しましょう",
   "chips": [
    "二分探索",
    "半分ずつ",
    "効率"
   ],
   "file": "main.py",
   "code": "data = [12, 25, 37, 48, 59, 63, 77, 88, 94]\ntarget = 37\nlow, high = 0, len(data) - 1\ncount = 0\nwhile low <= high:\n    count = count + 1\n    mid = (low + high) // 2\n    if data[mid] == target:\n        print(target, \"を\", count, \"回で見つけました\")\n        break\n    elif data[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1",
   "check": "target\\s*=\\s*88\\b",
   "hint": "ヒント：// は割り算の商だけを取り出す記号。真ん中の番号を求めるのに使います。",
   "steps": [
    "実行して何回で見つかるか確認する",
    "target を 88 に変える",
    "回数が少ないままか確かめる"
   ],
   "quiz": {
    "q": "二分探索が使えるのはどんなデータ？",
    "options": [
     "バラバラのデータ",
     "並んでいるデータ",
     "文字だけのデータ"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」アルゴリズム",
   "fun": "自由チャレンジ：「二分探索」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-17",
   "num": 17,
   "chapter": "章3 アルゴリズム",
   "title": "再帰の入口",
   "guide": "ナビです。再帰は、関数が自分自身を呼ぶ仕組みです。階乗（5! = 5×4×3×2×1）は、fact(5) = 5 × fact(4) と小さく分けていけるのです。止まる条件を忘れると無限に続くから注意ですね。",
   "mission": "ミッション：print(fact(5)) を print(fact(6)) に書き換えて、720と表示させよう",
   "chips": [
    "再帰",
    "階乗",
    "止まる条件"
   ],
   "file": "main.py",
   "code": "def fact(n):\n    if n == 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(5))",
   "check": "print\\(\\s*fact\\(\\s*6\\s*\\)\\s*\\)",
   "hint": "ヒント：fact(6) は 6×5×4×3×2×1。答えが720になるはずです。",
   "steps": [
    "実行して120を確認する",
    "fact(6) に書き換える",
    "720と出るか確かめる"
   ],
   "quiz": {
    "q": "再帰で必ず必要なのは？",
    "options": [
     "print",
     "リスト",
     "止まる条件"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」アルゴリズム",
   "fun": "自由チャレンジ：「再帰の入口」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-18",
   "num": 18,
   "chapter": "章3 アルゴリズム",
   "title": "迷路を解く",
   "guide": "ナビです。章3のまとめに、迷路を進むプログラムを見てみましょう。壁（#）を避けて進む道を探すのは、探索の応用です。まずは地図を表示して、スタートとゴールを確かめよう。",
   "mission": "ミッション：maze の2行目を \"#.###\" から \"#...#\" に書き換えて、通れる道を増やしましょう",
   "chips": [
    "迷路",
    "2次元リスト",
    "探索の応用"
   ],
   "file": "main.py",
   "code": "maze = [\n    \"#####\",\n    \"#.###\",\n    \"#...#\",\n    \"###.#\",\n    \"#####\",\n]\nfor row in maze:\n    print(row)\nprint(\"Sはスタート、.は通路、#は壁だよ\")",
   "check": "[\"\\']#\\.\\.\\.#[\"\\']\\s*,\\s*\\n\\s*[\"\\']#\\.\\.\\.#[\"\\']",
   "hint": "ヒント：文字列の並びで地図を表しているよ。2行目を3行目と同じ形に書き換えよう。",
   "steps": [
    "実行して迷路が表示されるのを確認する",
    "2行目を #...# に書き換える",
    "通路が増えた地図を確認する"
   ],
   "quiz": {
    "q": "迷路で # は何を表している？",
    "options": [
     "壁",
     "通路",
     "ゴール"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」アルゴリズム",
   "fun": "自由チャレンジ：「迷路を解く」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-19",
   "num": 19,
   "chapter": "章4 データ分析",
   "title": "平均を求める",
   "guide": "ナビです。データ分析の第一歩は平均です。合計を個数で割るだけだけど、len() で個数を数えるのがポイントですね。テストの平均を出してみましょう。",
   "mission": "ミッション：scores に 60 を追加して、平均が下がるのを確認しましょう",
   "chips": [
    "平均",
    "合計÷個数",
    "len"
   ],
   "file": "main.py",
   "code": "scores = [80, 90, 70, 100, 85]\ntotal = 0\nfor s in scores:\n    total = total + s\naverage = total / len(scores)\nprint(\"平均は\", average, \"点です\")",
   "check": "scores\\s*=\\s*\\[[^\\]]*60[^\\]]*\\]",
   "hint": "ヒント：個数が増えても len(scores) が自動で数えてくれるから、式はそのままでOK。",
   "steps": [
    "実行して平均85.0を確認する",
    "scores に 60 を追加する",
    "平均が下がるか確かめる"
   ],
   "quiz": {
    "q": "平均の求め方は？",
    "options": [
     "合計×個数",
     "合計÷個数",
     "最大−最小"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」分析",
   "fun": "自由チャレンジ：「平均を求める」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-20",
   "num": 20,
   "chapter": "章4 データ分析",
   "title": "中央値",
   "guide": "ナビです。中央値は、並べ替えたとき真ん中に来る値です。極端に大きい値があると平均は引っ張られるけど、中央値は影響を受けにくいのです。",
   "mission": "ミッション：data を [10, 20, 30, 40, 1000] に書き換えて、平均と中央値の違いを見ましょう",
   "chips": [
    "中央値",
    "並べ替え",
    "代表値"
   ],
   "file": "main.py",
   "code": "data = [10, 20, 30, 40, 50]\nsorted_data = sorted(data)\nmedian = sorted_data[len(data) // 2]\nprint(\"中央値は\", median)\nprint(\"平均は\", sum(data) / len(data))",
   "check": "data\\s*=\\s*\\[\\s*10\\s*,\\s*20\\s*,\\s*30\\s*,\\s*40\\s*,\\s*1000\\s*\\]",
   "hint": "ヒント：1000という極端な値で、平均だけが大きく跳ね上がるはずです。",
   "steps": [
    "実行して中央値30・平均30を確認する",
    "最後の値を1000に変える",
    "平均だけ大きくなるか確かめる"
   ],
   "quiz": {
    "q": "極端な値の影響を受けにくいのは？",
    "options": [
     "平均",
     "合計",
     "中央値"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」分析",
   "fun": "自由チャレンジ：「中央値」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-21",
   "num": 21,
   "chapter": "章4 データ分析",
   "title": "割合を計算",
   "guide": "ナビです。割合は「部分 ÷ 全体 × 100」でパーセントになります。アンケート結果を割合で表すと、人数が違っても比べやすくなるのです。",
   "mission": "ミッション：yes を 18 に書き換えて、賛成の割合を60%にしましょう",
   "chips": [
    "割合",
    "パーセント",
    "割り算"
   ],
   "file": "main.py",
   "code": "total = 30\nyes = 12\nrate = yes / total * 100\nprint(\"賛成は\", rate, \"%です\")",
   "check": "yes\\s*=\\s*18\\b",
   "hint": "ヒント：18 ÷ 30 = 0.6。100をかけると60%になります。",
   "steps": [
    "実行して40%を確認する",
    "yes を 18 に変える",
    "60%と出るか確かめる"
   ],
   "quiz": {
    "q": "割合（%）の計算式は？",
    "options": [
     "部分÷全体×100",
     "部分×全体",
     "全体÷部分"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」分析",
   "fun": "自由チャレンジ：「割合を計算」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-22",
   "num": 22,
   "chapter": "章4 データ分析",
   "title": "ばらつきを見る",
   "guide": "ナビです。平均が同じでも、点数の散らばり方は違うことがあります。最大と最小の差（範囲）を見ると、ばらつきの大きさが分かるのです。",
   "mission": "ミッション：print(\"範囲は\", max(scores) - min(scores)) を追加して、ばらつきを表示しましょう",
   "chips": [
    "範囲",
    "最大−最小",
    "ばらつき"
   ],
   "file": "main.py",
   "code": "scores = [55, 70, 82, 90, 98]\nprint(\"最大は\", max(scores))\nprint(\"最小は\", min(scores))",
   "check": "max\\(\\s*scores\\s*\\)\\s*-\\s*min\\(\\s*scores\\s*\\)",
   "hint": "ヒント：98 − 55 = 43。範囲が大きいほど、点数が散らばっているということです。",
   "steps": [
    "実行して最大・最小を確認する",
    "範囲を計算する行を追加する",
    "43と出るか確かめる"
   ],
   "quiz": {
    "q": "範囲の求め方は？",
    "options": [
     "最大＋最小",
     "最大−最小",
     "最大÷最小"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」分析",
   "fun": "自由チャレンジ：「ばらつきを見る」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-23",
   "num": 23,
   "chapter": "章4 データ分析",
   "title": "集計して表示",
   "guide": "ナビです。アンケートの答えを数えるときは、辞書に「答え: 個数」をためていきます。初めて出た答えは0から数え始めるのがコツですね。",
   "mission": "ミッション：answers に \"サッカー\" を2つ追加して、サッカーが3票になるのを確認しましょう",
   "chips": [
    "集計",
    "辞書",
    "カウント"
   ],
   "file": "main.py",
   "code": "answers = [\"サッカー\", \"音楽\", \"読書\", \"音楽\", \"ゲーム\", \"音楽\"]\ncounts = {}\nfor a in answers:\n    counts[a] = counts.get(a, 0) + 1\nfor name, n in counts.items():\n    print(name, \":\", n, \"票\")",
   "check": "answers\\s*=\\s*\\[[^\\]]*サッカー[^\\]]*サッカー[^\\]]*サッカー[^\\]]*\\]",
   "hint": "ヒント：counts.get(a, 0) は「まだ無ければ0」という意味。集計の定番テクニックです。",
   "steps": [
    "実行して音楽3票を確認する",
    "サッカーを2つ追加する",
    "サッカーも3票になるか確かめる"
   ],
   "quiz": {
    "q": "集計で個数をためるのに便利なのは？",
    "options": [
     "print",
     "range",
     "辞書"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」分析",
   "fun": "自由チャレンジ：「集計して表示」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-24",
   "num": 24,
   "chapter": "章4 データ分析",
   "title": "分析レポート",
   "guide": "ナビです。章4のまとめに、平均・最大・最小をまとめたレポートを作りましょう。数字を並べるだけでなく、言葉で説明を添えると伝わりやすくなります。",
   "mission": "ミッション：print(\"人数は\", len(scores), \"人です\") を追加して、人数もレポートに入れましょう",
   "chips": [
    "レポート",
    "まとめ",
    "表示の工夫"
   ],
   "file": "main.py",
   "code": "scores = [80, 90, 70, 100, 85, 65]\nprint(\"=== テスト分析レポート ===\")\nprint(\"平均は\", sum(scores) / len(scores), \"点\")\nprint(\"最高は\", max(scores), \"点、最低は\", min(scores), \"点\")",
   "check": "print\\([^)]*len\\(\\s*scores\\s*\\)",
   "hint": "ヒント：len(scores) で人数が分かります。レポートの行を1行足すだけです。",
   "steps": [
    "実行してレポートを確認する",
    "人数の行を追加する",
    "6人と表示されるか確かめる"
   ],
   "quiz": {
    "q": "レポートで大切なのは？",
    "options": [
     "数字と言葉の説明を添える",
     "数字だけ並べる",
     "長く書く"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」分析",
   "fun": "自由チャレンジ：「分析レポート」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-25",
   "num": 25,
   "chapter": "章5 作品づくり",
   "title": "クイズ作り",
   "guide": "ナビです。作品づくりの章です。まずはクイズを作りましょう。問題と答えを辞書で持ち、予想と比べて正解を判定する仕組みですね。",
   "mission": "ミッション：guess を \"富士山\" に書き換えて、「正解！」と表示させよう",
   "chips": [
    "クイズ",
    "判定",
    "作品"
   ],
   "file": "main.py",
   "code": "quiz = {\"問題\": \"日本で一番高い山は？\", \"答え\": \"富士山\"}\nguess = \"北岳\"\nprint(quiz[\"問題\"])\nif guess == quiz[\"答え\"]:\n    print(\"正解！\")\nelse:\n    print(\"残念、答えは\", quiz[\"答え\"], \"でした\")",
   "check": "guess\\s*=\\s*[\"\\']富士山[\"\\']",
   "hint": "ヒント：guess の中身が答えとぴったり同じ文字になると正解になります。",
   "steps": [
    "実行して残念メッセージを確認する",
    "guess を 富士山 に変える",
    "正解と出るか確かめる"
   ],
   "quiz": {
    "q": "クイズの判定で使う記号は？",
    "options": [
     "=",
     "==",
     "!="
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 作品制作",
   "fun": "自由チャレンジ：「クイズ作り」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-26",
   "num": 26,
   "chapter": "章5 作品づくり",
   "title": "パスワード生成",
   "guide": "ナビです。random を使うと、コンピュータにランダムな選択をさせられます。文字の集まりから1文字ずつ選んで、パスワードを作ってみましょう。",
   "mission": "ミッション：length を 12 に書き換えて、12文字のパスワードを作りましょう",
   "chips": [
    "random",
    "生成",
    "文字列"
   ],
   "file": "main.py",
   "code": "import random\nletters = \"abcdefghjkmnpqrstuvwxyz23456789\"\nlength = 8\npassword = \"\"\nfor i in range(length):\n    password = password + random.choice(letters)\nprint(\"パスワード:\", password)",
   "check": "length\\s*=\\s*12\\b",
   "hint": "ヒント：実行するたびに違うパスワードになります。長くするほど当てにくくなるのです。",
   "steps": [
    "実行して8文字のパスワードを確認する",
    "length を 12 に変える",
    "12文字になるか確かめる",
    "何回か実行して毎回変わるのを見る"
   ],
   "quiz": {
    "q": "random.choice は何をする？",
    "options": [
     "並べ替える",
     "数える",
     "中から1つランダムに選ぶ"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 作品制作",
   "fun": "自由チャレンジ：「パスワード生成」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-27",
   "num": 27,
   "chapter": "章5 作品づくり",
   "title": "暗号を作る",
   "guide": "ナビです。文字を数に変えてずらすと、簡単な暗号が作れます。ord() は文字を数に、chr() は数を文字に戻す命令ですね。3文字ずらす古典的な暗号を試しましょう。",
   "mission": "ミッション：shift を 5 に書き換えて、暗号の文字が変わるのを確認しましょう",
   "chips": [
    "暗号",
    "ord/chr",
    "文字コード"
   ],
   "file": "main.py",
   "code": "message = \"HELLO\"\nshift = 3\nresult = \"\"\nfor ch in message:\n    result = result + chr(ord(ch) + shift)\nprint(message, \"→\", result)",
   "check": "shift\\s*=\\s*5\\b",
   "hint": "ヒント：ずらす数を変えると暗号も変わります。戻すときは同じ数だけ引けばいいのです。",
   "steps": [
    "実行してKHOORを確認する",
    "shift を 5 に変える",
    "暗号が変わるか確かめる"
   ],
   "quiz": {
    "q": "ord() は何をする？",
    "options": [
     "文字を数に変える",
     "数を文字に変える",
     "文字を消す"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 作品制作",
   "fun": "自由チャレンジ：「暗号を作る」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-28",
   "num": 28,
   "chapter": "章5 作品づくり",
   "title": "チャットボット風",
   "guide": "ナビです。キーワードに反応して返事をする、チャットボット風の作品です。if と elif で言葉ごとに返事を分けているのです。返事のパターンを増やしてみましょう。",
   "mission": "ミッション：「疲れた」という言葉への返事を elif で追加しましょう（print(\"ゆっくり休んでね\") を含めること）",
   "chips": [
    "チャットボット",
    "elif",
    "分岐"
   ],
   "file": "main.py",
   "code": "word = \"こんにちは\"\nif word == \"こんにちは\":\n    print(\"こんにちは！元気？\")\nelif word == \"ありがとう\":\n    print(\"どういたしまして\")\nelse:\n    print(\"なるほど、それで？\")",
   "check": "elif\\s+word\\s*==\\s*[\"\\']疲れた[\"\\']",
   "hint": "ヒント：elif の行を else の前に足しましょう。word を「疲れた」に変えると返事を確かめられるよ。",
   "steps": [
    "実行してあいさつの返事を確認する",
    "疲れた への elif を追加する",
    "word を 疲れた に変えて返事を見る"
   ],
   "quiz": {
    "q": "条件を3つ以上に分けるとき使うのは？",
    "options": [
     "break",
     "elif",
     "def"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 作品制作",
   "fun": "自由チャレンジ：「チャットボット風」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-29",
   "num": 29,
   "chapter": "章5 作品づくり",
   "title": "データ作品",
   "guide": "ナビです。数字のデータを棒グラフ風に表示する作品です。\"*\" を個数分くり返すと、長さで量が伝わるのです。見せ方の工夫もプログラミングの大事な部分ですね。",
   "mission": "ミッション：data の「金」を 12 に書き換えて、一番長い棒にしましょう",
   "chips": [
    "グラフ表示",
    "文字列の繰り返し",
    "見せ方"
   ],
   "file": "main.py",
   "code": "data = {\"月\": 5, \"火\": 8, \"水\": 3, \"木\": 7, \"金\": 6}\nfor day, n in data.items():\n    print(day, \"*\" * n, n)",
   "check": "[\"\\']金[\"\\']\\s*:\\s*12\\b",
   "hint": "ヒント：\"*\" * n で、星が n 個並ぶよ。数字を変えると棒の長さが変わるね。",
   "steps": [
    "実行して棒グラフを確認する",
    "金の値を12に変える",
    "一番長い棒になるか確かめる"
   ],
   "quiz": {
    "q": "\"*\" * 4 の結果は？",
    "options": [
     "*4",
     "エラー",
     "****"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 作品制作",
   "fun": "自由チャレンジ：「データ作品」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-30",
   "num": 30,
   "chapter": "章5 作品づくり",
   "title": "作品発表",
   "guide": "ナビです。章5の締めくくりは作品発表です。作った作品のタイトルと工夫した点を、プログラムで紹介文として表示してみましょう。伝える力も作品の一部ですね。",
   "mission": "ミッション：title を自分の作品名（例: \"数当てゲーム2\"）に書き換え、point も自分の工夫に書き換えよう",
   "chips": [
    "発表",
    "紹介文",
    "まとめ"
   ],
   "file": "main.py",
   "code": "title = \"わたしの作品\"\npoint = \"ヒントの出し方を工夫しました\"\nprint(\"作品名:\", title)\nprint(\"工夫した点:\", point)\nprint(\"ぜひ遊んでみてください！\")",
   "check": "title\\s*=\\s*[\"\\'](?!わたしの作品[\"\\'])[^\"\\']+[\"\\']",
   "hint": "ヒント：title と point の文字を自分の言葉に変えるだけ。発表の練習にもなります。",
   "steps": [
    "実行して紹介文を確認する",
    "title と point を書き換える",
    "自分の紹介文になっているか確かめる"
   ],
   "quiz": {
    "q": "作品発表で大切なのは？",
    "options": [
     "工夫した点を言葉で伝える",
     "コードを全部読む",
     "長く話す"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 作品制作",
   "fun": "自由チャレンジ：「作品発表」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-31",
   "num": 31,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "条件で絞り込む",
   "guide": "ナビです。データの中から条件に合うものだけを取り出すのが「絞り込み」です。80点以上の人だけを集めるように、if とリストを組み合わせるのです。",
   "mission": "ミッション：条件を s >= 90 に書き換えて、90点以上だけが残るようにしましょう",
   "chips": [
    "絞り込み",
    "if",
    "リスト"
   ],
   "file": "main.py",
   "code": "scores = [72, 95, 68, 88, 91, 60]\npassed = []\nfor s in scores:\n    if s >= 80:\n        passed.append(s)\nprint(\"80点以上:\", passed)",
   "check": "if\\s+s\\s*>=\\s*90\\b",
   "hint": "ヒント：append はリストの最後に追加する命令。条件を厳しくすると残る数が減るよ。",
   "steps": [
    "実行して80点以上が3つ残るのを確認する",
    "条件を90以上に変える",
    "95と91だけになるか確かめる"
   ],
   "quiz": {
    "q": "append は何をする？",
    "options": [
     "リストから消す",
     "リストに追加する",
     "並べ替える"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「条件で絞り込む」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-32",
   "num": 32,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "合計と平均の応用",
   "guide": "ナビです。sum() を使うと合計が一発で出ます。でも仕組みを知っているからこそ便利さが分かるのです。平均と一緒に、合計も表示してみましょう。",
   "mission": "ミッション：print(\"合計は\", sum(scores), \"点です\") を追加しましょう",
   "chips": [
    "sum",
    "集計の応用",
    "平均"
   ],
   "file": "main.py",
   "code": "scores = [80, 90, 70, 100, 85]\nprint(\"平均は\", sum(scores) / len(scores), \"点です\")",
   "check": "print\\([^)]*sum\\(\\s*scores\\s*\\)\\s*,",
   "hint": "ヒント：sum(scores) は425になるはず。平均の式の中でも使われているよ。",
   "steps": [
    "実行して平均を確認する",
    "合計の行を追加する",
    "425と出るか確かめる"
   ],
   "quiz": {
    "q": "sum([1, 2, 3]) の結果は？",
    "options": [
     "123",
     "エラー",
     "6"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「合計と平均の応用」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-33",
   "num": 33,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "一番多い答えを探す",
   "guide": "ナビです。集計した結果から一番多いものを探すのは、集計と最大値探しの組み合わせです。アンケートの「人気No.1」を決めてみましょう。",
   "mission": "ミッション：answers に \"読書\" を3つ追加して、読書が一番多くなりますうにしましょう",
   "chips": [
    "集計",
    "最大値",
    "組み合わせ"
   ],
   "file": "main.py",
   "code": "answers = [\"音楽\", \"読書\", \"音楽\", \"ゲーム\", \"音楽\", \"読書\"]\ncounts = {}\nfor a in answers:\n    counts[a] = counts.get(a, 0) + 1\nbest = max(counts, key=counts.get)\nprint(\"一番多いのは\", best, \"で\", counts[best], \"票です\")",
   "check": "answers\\s*=\\s*\\[[^\\]]*(読書[^\\]]*){5,}",
   "hint": "ヒント：読書は今2票。3つ足すと5票になって音楽の3票を抜くよ。",
   "steps": [
    "実行して音楽が一番多いのを確認する",
    "読書を3つ追加する",
    "読書が一番多くなるか確かめる"
   ],
   "quiz": {
    "q": "一番多い答えを探す手順は？",
    "options": [
     "集計してから最大を探す",
     "最初の一つを選ぶ",
     "並べ替えるだけ"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「一番多い答えを探す」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-34",
   "num": 34,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "サイコロのシミュレーション",
   "guide": "ナビです。シミュレーションは、現実の出来事をコンピュータの中で何回も試すことです。サイコロを100回振って、1の目が何回出るか数えてみましょう。",
   "mission": "ミッション：range(100) を range(1000) に書き換えて、回数を増やすと割合がどうなるか見ましょう",
   "chips": [
    "シミュレーション",
    "random",
    "確率"
   ],
   "file": "main.py",
   "code": "import random\nrandom.seed(1)\ncount = 0\nfor i in range(100):\n    dice = random.randint(1, 6)\n    if dice == 1:\n        count = count + 1\nprint(\"1の目は\", count, \"回出ました\")",
   "check": "range\\(\\s*1000\\s*\\)",
   "hint": "ヒント：1000回だと、1の目はだいたい6分の1（約167回）に近づくはずです。",
   "steps": [
    "実行して100回中の回数を確認する",
    "1000回に書き換える",
    "約167回に近づくか確かめる"
   ],
   "quiz": {
    "q": "サイコロで1が出る確率は？",
    "options": [
     "2分の1",
     "6分の1",
     "10分の1"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「サイコロのシミュレーション」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-35",
   "num": 35,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "貯金シミュレーション",
   "guide": "ナビです。毎月少しずつ貯めると何か月で目標に届くか、繰り返しで計算できます。while は「条件が成り立つ間ずっと繰り返す」命令ですね。",
   "mission": "ミッション：goal を 50000 に書き換えて、かかる月数が増えるのを確認しましょう",
   "chips": [
    "while",
    "シミュレーション",
    "目標"
   ],
   "file": "main.py",
   "code": "money = 0\ngoal = 30000\nmonths = 0\nwhile money < goal:\n    money = money + 5000\n    months = months + 1\nprint(months, \"か月で\", money, \"円たまります\")",
   "check": "goal\\s*=\\s*50000\\b",
   "hint": "ヒント：月5000円なら、50000円には10か月かかるはず。while の条件に注目ですね。",
   "steps": [
    "実行して6か月を確認する",
    "goal を 50000 に変える",
    "10か月になるか確かめる"
   ],
   "quiz": {
    "q": "while の繰り返しが止まるのは？",
    "options": [
     "10回たったら",
     "止まらない",
     "条件が成り立たなくなったら"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「貯金シミュレーション」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-36",
   "num": 36,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "文字列を分ける",
   "guide": "ナビです。split() を使うと、文字を区切りで分けてリストにできます。CSVのようなデータを読むときの基本テクニックですね。",
   "mission": "ミッション：line を \"数学,英語,理科,社会\" に書き換えて、4教科に分けよう",
   "chips": [
    "split",
    "文字列処理",
    "CSV"
   ],
   "file": "main.py",
   "code": "line = \"国語,数学,英語\"\nsubjects = line.split(\",\")\nprint(subjects)\nprint(\"教科数は\", len(subjects))",
   "check": "line\\s*=\\s*[\"\\']数学,英語,理科,社会[\"\\']",
   "hint": "ヒント：カンマで区切られた文字が、リストの要素に分かれるよ。",
   "steps": [
    "実行して3教科に分かれるのを確認する",
    "line を書き換える",
    "4教科になるか確かめる"
   ],
   "quiz": {
    "q": "\"a,b,c\".split(\",\") の結果は？",
    "options": [
     "[\"a\", \"b\", \"c\"]",
     "abc",
     "エラー"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「文字列を分ける」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-37",
   "num": 37,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "重複を取り除く",
   "guide": "ナビです。同じものが何個も入っているデータから、種類だけを取り出すには set（集合）が便利です。重複が自動で消える仕組みを見てみましょう。",
   "mission": "ミッション：colors に \"緑\" を追加して、種類が4つになるのを確認しましょう",
   "chips": [
    "set",
    "重複除去",
    "集合"
   ],
   "file": "main.py",
   "code": "colors = [\"赤\", \"青\", \"赤\", \"黄\", \"青\", \"赤\"]\nkinds = set(colors)\nprint(\"種類は\", kinds)\nprint(\"全部で\", len(kinds), \"種類です\")",
   "check": "colors\\s*=\\s*\\[[^\\]]*緑[^\\]]*\\]",
   "hint": "ヒント：set にすると順番はバラバラになるけど、種類の数は正しく数えられるよ。",
   "steps": [
    "実行して3種類を確認する",
    "緑を追加する",
    "4種類になるか確かめる"
   ],
   "quiz": {
    "q": "set の特徴は？",
    "options": [
     "順番を守る",
     "重複が消える",
     "数字だけ入る"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「重複を取り除く」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-38",
   "num": 38,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "対応表を作る",
   "guide": "ナビです。2つのリストを zip で組み合わせると、名前と点数の対応表が作れます。名簿と成績のように、ペアのデータを扱うときに便利ですね。",
   "mission": "ミッション：names に \"はる\"、scores に 88 を追加して、3人分表示しましょう",
   "chips": [
    "zip",
    "対応表",
    "ペア"
   ],
   "file": "main.py",
   "code": "names = [\"あおい\", \"そら\"]\nscores = [92, 75]\nfor name, score in zip(names, scores):\n    print(name, \"さん:\", score, \"点\")",
   "check": "names\\s*=\\s*\\[[^\\]]*はる[^\\]]*\\]",
   "hint": "ヒント：2つのリストの長さをそろえるのが約束。片方だけ増やすと表示されないよ。",
   "steps": [
    "実行して2人分を確認する",
    "両方のリストに1つずつ追加する",
    "3人分表示されるか確かめる"
   ],
   "quiz": {
    "q": "zip は何をする？",
    "options": [
     "圧縮する",
     "並べ替える",
     "2つのリストをペアにする"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「対応表を作る」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-39",
   "num": 39,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "条件を重ねる",
   "guide": "ナビです。and を使うと「AかつB」、or を使うと「AまたはB」という条件が作れます。80点以上で出席も良い人、のように条件を重ねてみましょう。",
   "mission": "ミッション：score を 85 に書き換えて、「優秀です」と表示させよう",
   "chips": [
    "and/or",
    "複合条件",
    "論理"
   ],
   "file": "main.py",
   "code": "score = 75\nattendance = 95\nif score >= 80 and attendance >= 90:\n    print(\"優秀です\")\nelif score >= 80 or attendance >= 90:\n    print(\"あと少しで優秀です\")\nelse:\n    print(\"がんばろう\")",
   "check": "score\\s*=\\s*85\\b",
   "hint": "ヒント：and は両方成り立つときだけ。85点と出席95%なら両方クリアですね。",
   "steps": [
    "実行して「あと少し」を確認する",
    "score を 85 に変える",
    "優秀と出るか確かめる"
   ],
   "quiz": {
    "q": "and の条件が成り立つのは？",
    "options": [
     "両方成り立つとき",
     "片方だけ成り立つとき",
     "どちらも成り立たないとき"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「条件を重ねる」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-40",
   "num": 40,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "データ処理のまとめ",
   "guide": "ナビです。章6のまとめです。絞り込み・集計・平均を組み合わせて、クラスの成績を分析しましょう。これまで覚えた道具を総動員ですね。",
   "mission": "ミッション：print(\"90点以上は\", len([s for s in scores if s >= 90]), \"人です\") を追加しましょう",
   "chips": [
    "総まとめ",
    "分析",
    "組み合わせ"
   ],
   "file": "main.py",
   "code": "scores = [72, 95, 68, 88, 91, 60, 84, 77]\nprint(\"人数は\", len(scores), \"人\")\nprint(\"平均は\", sum(scores) / len(scores), \"点\")\nprint(\"最高は\", max(scores), \"点、最低は\", min(scores), \"点\")",
   "check": "len\\(\\s*\\[\\s*s\\s+for\\s+s\\s+in\\s+scores\\s+if\\s+s\\s*>=\\s*90\\s*\\]\\s*\\)",
   "hint": "ヒント：[s for s in scores if ...] は絞り込みを1行で書く書き方。len で人数になります。",
   "steps": [
    "実行して分析結果を確認する",
    "90点以上の人数の行を追加する",
    "2人と出るか確かめる"
   ],
   "quiz": {
    "q": "データ分析の基本の流れは？",
    "options": [
     "表示するだけ",
     "集める→集計する→読み取る",
     "並べ替えるだけ"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」応用",
   "fun": "自由チャレンジ：「データ処理のまとめ」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-41",
   "num": 41,
   "chapter": "章7 本格作品づくり",
   "title": "じゃんけんゲーム",
   "guide": "ナビです。本格作品の章です。じゃんけんは、自分の手と相手の手を比べて勝ち負けを決めるゲームですね。勝つ組み合わせを条件で表すのがポイントです。",
   "mission": "ミッション：my_hand を \"パー\" に書き換えて、勝てるようにしよう（相手はグー）",
   "chips": [
    "ゲーム",
    "勝敗判定",
    "条件"
   ],
   "file": "main.py",
   "code": "my_hand = \"チョキ\"\ncom_hand = \"グー\"\nprint(\"あなた:\", my_hand, \"相手:\", com_hand)\nif my_hand == com_hand:\n    print(\"あいこです\")\nelif (my_hand == \"グー\" and com_hand == \"チョキ\") or (my_hand == \"チョキ\" and com_hand == \"パー\") or (my_hand == \"パー\" and com_hand == \"グー\"):\n    print(\"あなたの勝ち！\")\nelse:\n    print(\"あなたの負け…\")",
   "check": "my_hand\\s*=\\s*[\"\\']パー[\"\\']",
   "hint": "ヒント：パーはグーに勝つね。勝ちの条件が3つ並んでいる理由も読み解いてみよう。",
   "steps": [
    "実行して負けを確認する",
    "my_hand を パー に変える",
    "勝ちと出るか確かめる"
   ],
   "quiz": {
    "q": "じゃんけんでパーが勝つ相手は？",
    "options": [
     "チョキ",
     "パー",
     "グー"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「じゃんけんゲーム」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-42",
   "num": 42,
   "chapter": "章7 本格作品づくり",
   "title": "得点システム",
   "guide": "ナビです。ゲームには得点の仕組みが欠かせないね。正解で10点、ボーナスで追加点、という計算を関数にまとめると使いやすくなります。",
   "mission": "ミッション：bonus を True に書き換えて、ボーナス点が付くのを確認しましょう",
   "chips": [
    "得点",
    "関数",
    "ボーナス"
   ],
   "file": "main.py",
   "code": "def calc_score(correct, bonus):\n    score = correct * 10\n    if bonus:\n        score = score + 30\n    return score\n\nprint(\"得点は\", calc_score(7, False), \"点です\")",
   "check": "calc_score\\(\\s*7\\s*,\\s*True\\s*\\)",
   "hint": "ヒント：False を True に変えるだけ。70点に30点が足されて100点になるはずです。",
   "steps": [
    "実行して70点を確認する",
    "False を True に変える",
    "100点になるか確かめる"
   ],
   "quiz": {
    "q": "True / False は何を表す？",
    "options": [
     "はい／いいえの真偽",
     "数字",
     "文字"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「得点システム」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-43",
   "num": 43,
   "chapter": "章7 本格作品づくり",
   "title": "タイマーとカウントダウン",
   "guide": "ナビです。カウントダウンは、数字を減らしながら繰り返す仕組みです。range の使い方を工夫すると、逆向きにも数えられるのです。",
   "mission": "ミッション：range(5, 0, -1) を range(10, 0, -1) に書き換えて、10から数えよう",
   "chips": [
    "カウントダウン",
    "range応用",
    "逆向き"
   ],
   "file": "main.py",
   "code": "for n in range(5, 0, -1):\n    print(n)\nprint(\"スタート！\")",
   "check": "range\\(\\s*10\\s*,\\s*0\\s*,\\s*-1\\s*\\)",
   "hint": "ヒント：range(開始, 終了の手前, 進み方) という形。-1 で1ずつ減っていくよ。",
   "steps": [
    "実行して5から数えるのを確認する",
    "開始を10に変える",
    "10から1まで出るか確かめる"
   ],
   "quiz": {
    "q": "range(3, 0, -1) の順番は？",
    "options": [
     "0,1,2",
     "3,2,1",
     "1,2,3"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「タイマーとカウントダウン」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-44",
   "num": 44,
   "chapter": "章7 本格作品づくり",
   "title": "ランキング表示",
   "guide": "ナビです。得点を大きい順に並べて順位を付けるのがランキングです。sorted と enumerate を組み合わせると、順位付きで表示できるのです。",
   "mission": "ミッション：scores に {\"名前\": \"はる\", \"点数\": 99} を追加して、1位を入れ替えよう",
   "chips": [
    "ランキング",
    "sorted応用",
    "順位"
   ],
   "file": "main.py",
   "code": "scores = [\n    {\"名前\": \"あおい\", \"点数\": 92},\n    {\"名前\": \"そら\", \"点数\": 75},\n    {\"名前\": \"うみ\", \"点数\": 88},\n]\nranking = sorted(scores, key=lambda s: s[\"点数\"], reverse=True)\nfor i, s in enumerate(ranking, 1):\n    print(i, \"位:\", s[\"名前\"], s[\"点数\"], \"点\")",
   "check": "[\"\\']はる[\"\\']\\s*,\\s*[\"\\']点数[\"\\']\\s*:\\s*99",
   "hint": "ヒント：key=lambda s: s[\"点数\"] は「点数で並べ替えて」という指定です。",
   "steps": [
    "実行して順位を確認する",
    "はるさん99点を追加する",
    "1位が入れ替わるか確かめる"
   ],
   "quiz": {
    "q": "ランキングで大きい順にする指定は？",
    "options": [
     "small=True",
     "up=True",
     "reverse=True"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「ランキング表示」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-45",
   "num": 45,
   "chapter": "章7 本格作品づくり",
   "title": "クイズ大会",
   "guide": "ナビです。問題を何問も出して得点を競うクイズ大会を作りましょう。問題のリストを繰り返し、答え合わせをして点数をためていく仕組みですね。",
   "mission": "ミッション：answers の2つ目を \"東京\" に書き換えて、全問正解にしましょう",
   "chips": [
    "クイズ大会",
    "得点",
    "繰り返し"
   ],
   "file": "main.py",
   "code": "quizzes = [\n    {\"問題\": \"日本で一番高い山は？\", \"答え\": \"富士山\"},\n    {\"問題\": \"日本の首都は？\", \"答え\": \"東京\"},\n]\nanswers = [\"富士山\", \"大阪\"]\nscore = 0\nfor quiz, ans in zip(quizzes, answers):\n    if ans == quiz[\"答え\"]:\n        print(\"正解！\", quiz[\"問題\"])\n        score = score + 1\n    else:\n        print(\"残念…\", quiz[\"問題\"], \"答えは\", quiz[\"答え\"])\nprint(score, \"問正解でした\")",
   "check": "answers\\s*=\\s*\\[\\s*[\"\\']富士山[\"\\']\\s*,\\s*[\"\\']東京[\"\\']\\s*\\]",
   "hint": "ヒント：answers の2つ目が2問目の答えと合えば全問正解です。",
   "steps": [
    "実行して1問正解を確認する",
    "2つ目の答えを東京に変える",
    "2問正解になるか確かめる"
   ],
   "quiz": {
    "q": "何問も処理するときの基本は？",
    "options": [
     "繰り返し",
     "printを並べる",
     "変数を増やす"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「クイズ大会」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-46",
   "num": 46,
   "chapter": "章7 本格作品づくり",
   "title": "おみくじ",
   "guide": "ナビです。おみくじは、結果のリストからランダムに1つ選ぶ作品です。random.choice の使いどころですね。大吉が出るまで何回か実行してみましょう。",
   "mission": "ミッション：results に \"特大吉\" を追加して、レアな結果を増やしましょう",
   "chips": [
    "おみくじ",
    "random",
    "作品"
   ],
   "file": "main.py",
   "code": "import random\nresults = [\"大吉\", \"中吉\", \"小吉\", \"吉\", \"末吉\"]\nprint(\"今日の運勢は…\", random.choice(results), \"です\")",
   "check": "results\\s*=\\s*\\[[^\\]]*特大吉[^\\]]*\\]",
   "hint": "ヒント：リストに足すだけで候補が増えます。出る確率は6分の1になります。",
   "steps": [
    "実行しておみくじを引く",
    "特大吉を追加する",
    "何回か実行して出るか試す"
   ],
   "quiz": {
    "q": "random.choice(results) は？",
    "options": [
     "全部表示する",
     "1つランダムに選ぶ",
     "並べ替える"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「おみくじ」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-47",
   "num": 47,
   "chapter": "章7 本格作品づくり",
   "title": "文字アート",
   "guide": "ナビです。文字を並べて絵を描く文字アートです。繰り返しで星の数を増やしていくと、三角形のような模様が作れるのです。",
   "mission": "ミッション：range(1, 6) を range(1, 11) に書き換えて、大きな三角形にしましょう",
   "chips": [
    "文字アート",
    "模様",
    "繰り返し"
   ],
   "file": "main.py",
   "code": "for i in range(1, 6):\n    print(\"*\" * i)",
   "check": "range\\(\\s*1\\s*,\\s*11\\s*\\)",
   "hint": "ヒント：i が1から10まで増えるから、星の列も1個から10個まで伸びるよ。",
   "steps": [
    "実行して三角形を確認する",
    "range を書き換える",
    "大きな三角形になるか確かめる"
   ],
   "quiz": {
    "q": "\"*\" * i で i が3のときは？",
    "options": [
     "*3",
     "エラー",
     "***"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「文字アート」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-48",
   "num": 48,
   "chapter": "章7 本格作品づくり",
   "title": "データ作品の仕上げ",
   "guide": "ナビです。データ作品は、数字を見やすく伝える工夫が大事です。棒グラフにタイトルと単位を付けると、ぐっと伝わりやすくなります。",
   "mission": "ミッション：print(\"=== 1週間の読書時間（分）===\") を最初に追加して、タイトルを付けよう",
   "chips": [
    "データ作品",
    "グラフ",
    "仕上げ"
   ],
   "file": "main.py",
   "code": "data = {\"月\": 20, \"火\": 35, \"水\": 15, \"木\": 40, \"金\": 30}\nfor day, minutes in data.items():\n    print(day, \"#\" * (minutes // 5), minutes, \"分\")",
   "check": "print\\(\\s*[\"\\']=== 1週間の読書時間（分）===[\"\\']\\s*\\)",
   "hint": "ヒント：タイトルは一番最初に表示しましょう。# の数は「分 ÷ 5」で決まっているよ。",
   "steps": [
    "実行してグラフを確認する",
    "タイトルの行を先頭に追加する",
    "見やすくなったか確かめる"
   ],
   "quiz": {
    "q": "グラフにタイトルを付ける理由は？",
    "options": [
     "何のデータか伝えるため",
     "長くするため",
     "飾りのため"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「データ作品の仕上げ」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-49",
   "num": 49,
   "chapter": "章7 本格作品づくり",
   "title": "発表準備",
   "guide": "ナビです。発表の準備もプログラムで手伝えます。発表の流れをリストにして、時間配分と一緒に表示してみましょう。計画を立てる力も大事ですね。",
   "mission": "ミッション：plan に {\"内容\": \"質問タイム\", \"分\": 2} を追加して、合計時間を7分にしましょう",
   "chips": [
    "発表準備",
    "計画",
    "時間配分"
   ],
   "file": "main.py",
   "code": "plan = [\n    {\"内容\": \"作品の紹介\", \"分\": 1},\n    {\"内容\": \"実演\", \"分\": 3},\n    {\"内容\": \"工夫した点\", \"分\": 1},\n]\ntotal = 0\nfor p in plan:\n    print(p[\"内容\"], \":\", p[\"分\"], \"分\")\n    total = total + p[\"分\"]\nprint(\"合計\", total, \"分の発表です\")",
   "check": "[\"\\']質問タイム[\"\\']\\s*,\\s*[\"\\']分[\"\\']\\s*:\\s*2",
   "hint": "ヒント：plan に1つ足すと、表示も合計も自動で増えます。",
   "steps": [
    "実行して合計5分を確認する",
    "質問タイムを追加する",
    "合計7分になるか確かめる"
   ],
   "quiz": {
    "q": "発表計画をリストで持つ利点は？",
    "options": [
     "文字が大きくなる",
     "合計が自動で計算できる",
     "速く話せる"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「発表準備」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-50",
   "num": 50,
   "chapter": "章7 本格作品づくり",
   "title": "卒業作品",
   "guide": "ナビです。Pythonコース最後のレッスンです。学んだことを組み合わせて、自分の作品の紹介ページを作りましょう。ここから先は、あなたのアイデア次第ですね。",
   "mission": "ミッション：skills に \"ゲーム作り\" を追加して、できることリストを増やしましょう",
   "chips": [
    "卒業作品",
    "まとめ",
    "次のステップ"
   ],
   "file": "main.py",
   "code": "name = \"わたし\"\nskills = [\"計算\", \"データ集計\", \"クイズ作り\"]\nprint(name, \"のPython作品集\")\nfor skill in skills:\n    print(\"-\", skill, \"ができるようになりました\")\nprint(\"次はもっと大きな作品に挑戦します！\")",
   "check": "skills\\s*=\\s*\\[[^\\]]*ゲーム作り[^\\]]*\\]",
   "hint": "ヒント：skills に足すだけで表示が増えます。自分の言葉に書き換えてもOKですね。",
   "steps": [
    "実行して作品集を確認する",
    "ゲーム作りを追加する",
    "表示が増えるか確かめる",
    "name を自分の名前に変えてみる"
   ],
   "quiz": {
    "q": "プログラミング上達のコツは？",
    "options": [
     "暗記だけ",
     "見るだけ",
     "作って試すを繰り返す"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合制作",
   "fun": "自由チャレンジ：「卒業作品」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-51",
   "num": 51,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "すごろくの盤面を進む",
   "guide": "ナビです。すごろくは「位置」と「出目」の足し算で進むゲームですね。マスごとにイベントを用意すると、ただ進むだけじゃない面白さが生まれます。",
   "mission": "ミッション：events に 12 マスのイベント \"ゴール手前\" を追加しましょう",
   "chips": [
    "位置",
    "辞書",
    "イベント"
   ],
   "file": "main.py",
   "code": "pos = 0\ndices = [3, 5, 2, 4]\nevents = {3: \"1マス進む\", 8: \"1回休み\", 10: \"近道発見\"}\nfor d in dices:\n    pos = pos + d\n    print(\"出目\", d, \"位置\", pos, events.get(pos, \"\"))\nprint(\"最終位置\", pos)",
   "check": "12\\s*:\\s*\\\"ゴール手前\\\"",
   "hint": "ヒント：events の辞書に 12: \"ゴール手前\" の形で足します。カンマを忘れずにね。",
   "steps": [
    "実行して進み方を見る",
    "12マスのイベントを追加する",
    "最終位置で表示されるか確認する"
   ],
   "quiz": {
    "q": "辞書にないキーを安全に取り出す方法は？",
    "options": [
     "events.get(pos, \"\")",
     "events[pos]を必ず使う",
     "printしない"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「すごろくの盤面を進む」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-52",
   "num": 52,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "HPとダメージ計算",
   "guide": "ナビです。バトルの基本はHPからダメージを引くこと。0未満にならないよう max で下限を決めると、表示がおかしくならないです。",
   "mission": "ミッション：attack の値を 25 に変えて、倒すまでのターン数を減らそう",
   "chips": [
    "HP",
    "max",
    "ループ"
   ],
   "file": "main.py",
   "code": "hp = 80\nattack = 18\nturn = 0\nwhile hp > 0:\n    turn = turn + 1\n    hp = max(0, hp - attack)\n    print(turn, \"ターン目 HP\", hp)\nprint(turn, \"ターンで倒した\")",
   "check": "attack\\s*=\\s*25",
   "hint": "ヒント：attack = 18 の数字を 25 に書き換えるだけです。",
   "steps": [
    "実行してターン数を数える",
    "attack を25に変える",
    "ターン数が減るか比べる"
   ],
   "quiz": {
    "q": "HPがマイナスにならないようにする関数は？",
    "options": [
     "min",
     "max",
     "len"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「HPとダメージ計算」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-53",
   "num": 53,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "レベルアップの経験値表",
   "guide": "ナビです。レベルが上がるほど必要経験値を増やすと、ゲームに長く遊べる山場ができます。式で決めると表を自動で作れるね。",
   "mission": "ミッション：必要経験値の式を level * 120 に変えて、表を作り直しましょう",
   "chips": [
    "表",
    "式",
    "レベル"
   ],
   "file": "main.py",
   "code": "for level in range(1, 11):\n    need = level * 100\n    print(\"Lv\", level, \"必要経験値\", need)",
   "check": "level\\s*\\*\\s*120",
   "hint": "ヒント：need = level * 100 の 100 を 120 に変えます。",
   "steps": [
    "実行して表を見る",
    "式の数字を120に変える",
    "Lv10の値を確認する"
   ],
   "quiz": {
    "q": "range(1, 11) で最後の数字は？",
    "options": [
     "11",
     "9",
     "10"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「レベルアップの経験値表」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-54",
   "num": 54,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "敵の行動パターン",
   "guide": "ナビです。敵が決まった順番で動くと、プレイヤーは先読みして対策できます。剰余 % を使うとパターンを繰り返せるね。",
   "mission": "ミッション：pattern に \"回復\" を追加して、4つの行動を繰り返そう",
   "chips": [
    "剰余",
    "パターン",
    "リスト"
   ],
   "file": "main.py",
   "code": "pattern = [\"攻撃\", \"攻撃\", \"防御\"]\nfor turn in range(9):\n    action = pattern[turn % len(pattern)]\n    print(turn + 1, \"ターン目\", action)",
   "check": "pattern\\s*=\\s*\\[[^\\]]*回復[^\\]]*\\]",
   "hint": "ヒント：pattern のリスト末尾に \"回復\" を足します。len(pattern) が自動で4になります。",
   "steps": [
    "実行して行動順を見る",
    "pattern に回復を追加する",
    "9ターン分の順番を確認する"
   ],
   "quiz": {
    "q": "turn % len(pattern) の役割は？",
    "options": [
     "パターンを繰り返す",
     "足し算する",
     "並べ替える"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「敵の行動パターン」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-55",
   "num": 55,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "アイテム所持と使う",
   "guide": "ナビです。持ち物は辞書で数えると管理しやすいです。使ったら1減らす、0になったら使えない、というルールをコードにしましょう。",
   "mission": "ミッション：items に \"エリクサー\": 1 を追加しましょう",
   "chips": [
    "辞書",
    "所持数",
    "条件"
   ],
   "file": "main.py",
   "code": "items = {\"薬草\": 3, \"解毒剤\": 1}\nuse = [\"薬草\", \"薬草\", \"解毒剤\", \"薬草\"]\nfor name in use:\n    if items.get(name, 0) > 0:\n        items[name] = items[name] - 1\n        print(name, \"を使った 残り\", items[name])\n    else:\n        print(name, \"はもうない\")",
   "check": "\\\"エリクサー\\\"\\s*:\\s*1",
   "hint": "ヒント：items の辞書に \"エリクサー\": 1 を足します。",
   "steps": [
    "実行して残り数を見る",
    "エリクサーを追加する",
    "辞書の書き方を確認する"
   ],
   "quiz": {
    "q": "items.get(name, 0) の 0 は何のため？",
    "options": [
     "足し算",
     "ない場合の初期値",
     "並べ替え"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「アイテム所持と使う」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-56",
   "num": 56,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "マップを文字で描く",
   "guide": "ナビです。2次元リストを使うと、ゲームのマップを文字で描けます。行ごとに join でつなぐと見やすくなります。",
   "mission": "ミッション：宝箱 \"T\" をマップのどこか1か所に置こう",
   "chips": [
    "2次元リスト",
    "join",
    "マップ"
   ],
   "file": "main.py",
   "code": "map_data = [\n    [\"#\", \"#\", \"#\", \"#\", \"#\"],\n    [\"#\", \".\", \".\", \"P\", \"#\"],\n    [\"#\", \".\", \"#\", \".\", \"#\"],\n    [\"#\", \"#\", \"#\", \"#\", \"#\"],\n]\nfor row in map_data:\n    print(\"\".join(row))",
   "check": "\\[[^\\n]*\"T\"[^\\n]*\\]",
   "hint": "ヒント：\".\" のどれかを \"T\" に書き換えると宝箱になります。壁 # はそのままです。",
   "steps": [
    "実行してマップを見る",
    ". の1つを T に変える",
    "宝箱が表示されるか確認する"
   ],
   "quiz": {
    "q": "\".\".join(row) は何をする？",
    "options": [
     "行を消す",
     "数える",
     "行の文字をつなぐ"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「マップを文字で描く」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-57",
   "num": 57,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "キャラを上下左右に動かす",
   "guide": "ナビです。移動は x と y の増減で表せます。方向ごとの変化量を辞書にしておくと、コマンド列を順に実行できるね。",
   "mission": "ミッション：moves に \"上\" を2回追加して、最後の位置を変えましょう",
   "chips": [
    "座標",
    "辞書",
    "移動"
   ],
   "file": "main.py",
   "code": "x, y = 2, 2\ndirs = {\"上\": (0, -1), \"下\": (0, 1), \"左\": (-1, 0), \"右\": (1, 0)}\nmoves = [\"右\", \"右\", \"下\"]\nfor m in moves:\n    dx, dy = dirs[m]\n    x, y = x + dx, y + dy\n    print(m, \"→\", x, y)",
   "check": "moves\\s*=\\s*\\[[^\\]]*\\\"上\\\"[^\\]]*\\\"上\\\"[^\\]]*\\]",
   "hint": "ヒント：moves のリストに \"上\", \"上\" を足します。",
   "steps": [
    "実行して位置の変化を見る",
    "moves に上を2回足す",
    "最後の座標を確認する"
   ],
   "quiz": {
    "q": "「上」に動くとき y はどうなる？（画面座標）",
    "options": [
     "減る",
     "増える",
     "変わらない"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「キャラを上下左右に動かす」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-58",
   "num": 58,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "当たり判定と距離",
   "guide": "ナビです。2つのキャラが近いかどうかは距離で判定できます。横と縦の差から、三平方の定理で距離を求めよう。",
   "mission": "ミッション：判定の基準を dist <= 3 に変えて、当たり範囲を広げよう",
   "chips": [
    "距離",
    "判定",
    "math"
   ],
   "file": "main.py",
   "code": "import math\nplayer = (2, 3)\nenemy = (5, 3)\ndx = player[0] - enemy[0]\ndy = player[1] - enemy[1]\ndist = math.sqrt(dx * dx + dy * dy)\nprint(\"距離\", dist)\nprint(\"当たった\" if dist <= 1 else \"当たっていない\")",
   "check": "dist\\s*<=\\s*3",
   "hint": "ヒント：dist <= 1 の 1 を 3 に変えます。距離3ちょうどで当たるようになります。",
   "steps": [
    "実行して距離を見る",
    "基準を3に変える",
    "判定が変わるか確認する"
   ],
   "quiz": {
    "q": "距離を求める式はどれ？",
    "options": [
     "dx+dy",
     "sqrt(dx*dx+dy*dy)",
     "dx*dy"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「当たり判定と距離」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-59",
   "num": 59,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "ターン制バトルを完成させる",
   "guide": "ナビです。攻撃と防御を組み合わせるとバトルらしくなります。防御中はダメージを半分にする、というルールを関数にまとめよう。",
   "mission": "ミッション：防御時のダメージを // 3 に変えて、防御を強くしましょう",
   "chips": [
    "関数",
    "バトル",
    "条件"
   ],
   "file": "main.py",
   "code": "def damage(attack, guarding):\n    if guarding:\n        return attack // 2\n    return attack\n\nhp = 100\nfor turn, guard in enumerate([False, True, False, True], 1):\n    d = damage(30, guard)\n    hp = hp - d\n    print(turn, \"ターン ダメージ\", d, \"HP\", hp)",
   "check": "attack\\s*//\\s*3",
   "hint": "ヒント：attack // 2 の 2 を 3 に変えます。整数の割り算 // を使うのがポイントですね。",
   "steps": [
    "実行してダメージを見る",
    "// 3 に変える",
    "防御ターンのダメージを比べる"
   ],
   "quiz": {
    "q": "attack // 2 は何をする？",
    "options": [
     "小数で割る",
     "2倍する",
     "整数で割って切り捨てる"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「ターン制バトルを完成させる」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-60",
   "num": 60,
   "chapter": "章8 ゲーム・シミュレーション応用",
   "title": "ゲームバランスを調整する",
   "guide": "ナビです。強さのバランスは、たくさん試して勝率を見るのが確実です。決まった手順で100回試すと、感覚ではなく数字で調整できるね。",
   "mission": "ミッション：試行回数を range(200) に変えて、勝率をより正確に見ましょう",
   "chips": [
    "シミュレーション",
    "勝率",
    "調整"
   ],
   "file": "main.py",
   "code": "wins = 0\nfor i in range(100):\n    player_power = 50 + (i * 7) % 20\n    enemy_power = 55 + (i * 11) % 20\n    if player_power >= enemy_power:\n        wins = wins + 1\nprint(\"勝率\", wins, \"%/100回\")",
   "check": "range\\(200\\)",
   "hint": "ヒント：range(100) を range(200) に変えます。表示の %/100回 も直すと分かりやすいね。",
   "steps": [
    "実行して勝率を見る",
    "試行を200回に増やす",
    "勝率が安定するか見る"
   ],
   "quiz": {
    "q": "バランス調整で試行回数を増やす理由は？",
    "options": [
     "結果が安定する",
     "速くなる",
     "コードが短くなる"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「モデル化とシミュレーション」応用",
   "fun": "自由チャレンジ：「ゲームバランスを調整する」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-61",
   "num": 61,
   "chapter": "章9 データ分析実践",
   "title": "表データを辞書のリストで扱う",
   "guide": "ナビです。表の1行を辞書にすると、列の名前で値を取り出せます。これがデータ分析の基本形ですね。",
   "mission": "ミッション：data に {\"name\": \"D\", \"score\": 88} の行を追加しましょう",
   "chips": [
    "表データ",
    "辞書",
    "リスト"
   ],
   "file": "main.py",
   "code": "data = [\n    {\"name\": \"A\", \"score\": 72},\n    {\"name\": \"B\", \"score\": 95},\n    {\"name\": \"C\", \"score\": 64},\n]\nfor row in data:\n    print(row[\"name\"], row[\"score\"])",
   "check": "\\\"name\\\"\\s*:\\s*\\\"D\\\"",
   "hint": "ヒント：data のリストに新しい辞書の行を足します。カンマを忘れずにね。",
   "steps": [
    "実行して表を見る",
    "Dの行を追加する",
    "4行表示されるか確認する"
   ],
   "quiz": {
    "q": "row[\"score\"] で取り出せるのは？",
    "options": [
     "名前",
     "点数",
     "行番号"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「表データを辞書のリストで扱う」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-62",
   "num": 62,
   "chapter": "章9 データ分析実践",
   "title": "グループ別の平均",
   "guide": "ナビです。クラスごとの平均みたいに、グループで分けて集計すると違いが見えてくります。合計と件数を辞書で数えよう。",
   "mission": "ミッション：data に (\"2組\", 90) を追加して、2組の平均を上げよう",
   "chips": [
    "グループ集計",
    "平均",
    "辞書"
   ],
   "file": "main.py",
   "code": "data = [(\"1組\", 80), (\"1組\", 70), (\"2組\", 60), (\"2組\", 75)]\nsums, counts = {}, {}\nfor group, score in data:\n    sums[group] = sums.get(group, 0) + score\n    counts[group] = counts.get(group, 0) + 1\nfor group in sums:\n    print(group, \"平均\", sums[group] / counts[group])",
   "check": "\\(\\\"2組\\\",\\s*90\\)",
   "hint": "ヒント：data のリストに (\"2組\", 90) を足します。",
   "steps": [
    "実行して平均を見る",
    "2組のデータを足す",
    "平均の変化を確認する"
   ],
   "quiz": {
    "q": "グループ平均に必要な2つの集計は？",
    "options": [
     "最大と最小",
     "名前と番号",
     "合計と件数"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「グループ別の平均」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-63",
   "num": 63,
   "chapter": "章9 データ分析実践",
   "title": "クロス集計",
   "guide": "ナビです。2つの項目の組み合わせで数えるのがクロス集計です。例えば学年×部活の人数表が作れるね。",
   "mission": "ミッション：data に (\"2年\", \"吹奏楽\") を追加しましょう",
   "chips": [
    "クロス集計",
    "タプル",
    "辞書"
   ],
   "file": "main.py",
   "code": "data = [(\"1年\", \"サッカー\"), (\"1年\", \"吹奏楽\"), (\"2年\", \"サッカー\"), (\"1年\", \"サッカー\")]\ntable = {}\nfor grade, club in data:\n    key = (grade, club)\n    table[key] = table.get(key, 0) + 1\nfor key in sorted(table):\n    print(key, table[key], \"人\")",
   "check": "\\(\\\"2年\\\",\\s*\\\"吹奏楽\\\"\\)",
   "hint": "ヒント：data に (\"2年\", \"吹奏楽\") を足します。新しい組み合わせが表に増えるね。",
   "steps": [
    "実行して集計表を見る",
    "新しい組み合わせを足す",
    "表の行が増えるか確認する"
   ],
   "quiz": {
    "q": "クロス集計のキーは何の組み合わせ？",
    "options": [
     "2つの項目",
     "1つの項目",
     "数字だけ"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「クロス集計」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-64",
   "num": 64,
   "chapter": "章9 データ分析実践",
   "title": "外れ値を見つける",
   "guide": "ナビです。平均を大きくずらす極端な値を外れ値といいます。平均からどれだけ離れているかで見つけよう。",
   "mission": "ミッション：判定の基準を abs(v - avg) > 30 に変えて、見つかる値を増やしましょう",
   "chips": [
    "外れ値",
    "平均",
    "abs"
   ],
   "file": "main.py",
   "code": "values = [50, 52, 48, 51, 49, 120]\navg = sum(values) / len(values)\nprint(\"平均\", round(avg, 1))\nfor v in values:\n    if abs(v - avg) > 40:\n        print(\"外れ値の候補\", v)",
   "check": "abs\\(v - avg\\) > 30",
   "hint": "ヒント：> 40 を > 30 に変えます。基準を下げると候補が増えるね。",
   "steps": [
    "実行して候補を見る",
    "基準を30に下げる",
    "候補の変化を確認する"
   ],
   "quiz": {
    "q": "外れ値があると平均はどうなる？",
    "options": [
     "変わらない",
     "大きくずれる",
     "必ず下がる"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「外れ値を見つける」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-65",
   "num": 65,
   "chapter": "章9 データ分析実践",
   "title": "相関の入口",
   "guide": "ナビです。2つのデータが一緒に増える関係を相関といいます。まずは平均より上か下かの組み合わせを数えて、傾向をつかもう。",
   "mission": "ミッション：pairs に (9, 95) を追加して、右上の組を増やしましょう",
   "chips": [
    "相関",
    "散布図",
    "傾向"
   ],
   "file": "main.py",
   "code": "pairs = [(2, 55), (4, 62), (6, 71), (8, 84), (3, 58), (7, 79)]\navg_x = sum(p[0] for p in pairs) / len(pairs)\navg_y = sum(p[1] for p in pairs) / len(pairs)\ncount = 0\nfor x, y in pairs:\n    if x > avg_x and y > avg_y:\n        count = count + 1\nprint(\"勉強時間も点数も平均より上の人数\", count)",
   "check": "pairs\\s*=\\s*\\[[^\\]]*\\(9,\\s*95\\)",
   "hint": "ヒント：pairs に (9, 95) を足します。",
   "steps": [
    "実行して人数を見る",
    "(9, 95) を足す",
    "人数が増えるか確認する"
   ],
   "quiz": {
    "q": "相関があるとはどういうこと？",
    "options": [
     "必ず原因になる",
     "値が同じ",
     "一緒に増減する傾向"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「相関の入口」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-66",
   "num": 66,
   "chapter": "章9 データ分析実践",
   "title": "移動平均で流れを見る",
   "guide": "ナビです。日々のばらつきをならして流れを見るのが移動平均です。直近3日分の平均をずらしながら計算しましょう。",
   "mission": "ミッション：window を 2 に変えて、2日移動平均にしましょう",
   "chips": [
    "移動平均",
    "スライス",
    "傾向"
   ],
   "file": "main.py",
   "code": "temps = [18, 20, 19, 23, 25, 24, 27]\nwindow = 3\nfor i in range(len(temps) - window + 1):\n    part = temps[i:i + window]\n    print(i + 1, \"日目から\", round(sum(part) / window, 1))",
   "check": "window\\s*=\\s*2",
   "hint": "ヒント：window = 3 を 2 に変えます。表示される行数も増えるね。",
   "steps": [
    "実行して移動平均を見る",
    "window を2に変える",
    "値の変化を確認する"
   ],
   "quiz": {
    "q": "移動平均の目的は？",
    "options": [
     "ばらつきをならす",
     "最大値を出す",
     "並べ替える"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「移動平均で流れを見る」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-67",
   "num": 67,
   "chapter": "章9 データ分析実践",
   "title": "変化率と前年比",
   "guide": "ナビです。増えた量だけじゃなく、割合で見ると大きさの違うものも比べられます。(今-前)/前 が変化率ですね。",
   "mission": "ミッション：sales の最後に 150 を追加して、変化率を計算しましょう",
   "chips": [
    "変化率",
    "割合",
    "比較"
   ],
   "file": "main.py",
   "code": "sales = [100, 110, 99, 132]\nfor i in range(1, len(sales)):\n    rate = (sales[i] - sales[i - 1]) / sales[i - 1] * 100\n    print(i + 1, \"月目\", round(rate, 1), \"%\")",
   "check": "sales\\s*=\\s*\\[[^\\]]*150[^\\]]*\\]",
   "hint": "ヒント：sales の末尾に 150 を足します。",
   "steps": [
    "実行して変化率を見る",
    "150を追加する",
    "最後の変化率を確認する"
   ],
   "quiz": {
    "q": "変化率の式はどれ？",
    "options": [
     "今/前だけ",
     "(今-前)/前",
     "今-前だけ"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「変化率と前年比」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-68",
   "num": 68,
   "chapter": "章9 データ分析実践",
   "title": "ヒストグラムを文字で描く",
   "guide": "ナビです。値の散らばりを棒グラフにすると分布が見えます。区間ごとに数えて、# の数で表そう。",
   "mission": "ミッション：区間の幅を range(0, 101, 20) に変えて、20点刻みにしましょう",
   "chips": [
    "分布",
    "ヒストグラム",
    "区間"
   ],
   "file": "main.py",
   "code": "scores = [42, 55, 61, 67, 72, 78, 83, 88, 91, 95]\nfor start in range(0, 101, 10):\n    count = 0\n    for s in scores:\n        if start <= s < start + 10:\n            count = count + 1\n    print(start, \"点台\", \"#\" * count)",
   "check": "range\\(0,\\s*101,\\s*20\\)",
   "hint": "ヒント：range の3つ目を 20 に変えます。区間の判定 start + 10 も 20 に直すと正確ですね。",
   "steps": [
    "実行して分布を見る",
    "刻みを20に変える",
    "棒の形を比べる"
   ],
   "quiz": {
    "q": "ヒストグラムで分かることは？",
    "options": [
     "名前の順番",
     "合計だけ",
     "値の分布"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「ヒストグラムを文字で描く」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-69",
   "num": 69,
   "chapter": "章9 データ分析実践",
   "title": "欠けたデータを扱う",
   "guide": "ナビです。実データには欠けがつきものです。None を除いて計算する、という前処理が分析の第一歩ですね。",
   "mission": "ミッション：欠けを除いた件数も print で表示しましょう（len(clean) を使う）",
   "chips": [
    "欠損",
    "None",
    "前処理"
   ],
   "file": "main.py",
   "code": "values = [80, None, 90, 70, None, 100]\nclean = [v for v in values if v is not None]\nprint(\"平均\", sum(clean) / len(clean))",
   "check": "print\\(\\s*\"件数\"\\s*,\\s*len\\(clean\\)\\s*\\)",
   "hint": "ヒント：print(\"件数\", len(clean)) の行を足します。今ある len(clean) は平均の式の中ですね。",
   "steps": [
    "実行して平均を見る",
    "件数の表示を足す",
    "欠けを除いた数が合うか確認する"
   ],
   "quiz": {
    "q": "None を除かずに平均を出すと？",
    "options": [
     "エラーになる",
     "正しく出る",
     "0になる"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「欠けたデータを扱う」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-70",
   "num": 70,
   "chapter": "章9 データ分析実践",
   "title": "分析レポートを実践する",
   "guide": "ナビです。集計を関数にまとめると、別のデータでも同じレポートが出せます。件数・平均・最大・最小を一度に出そう。",
   "mission": "ミッション：report 関数に中央値の表示を追加しましょう（sorted の真ん中）",
   "chips": [
    "レポート",
    "関数",
    "要約"
   ],
   "file": "main.py",
   "code": "def report(name, values):\n    print(name, \"件数\", len(values))\n    print(\"平均\", round(sum(values) / len(values), 1))\n    print(\"最大\", max(values), \"最小\", min(values))\n\nreport(\"1組\", [70, 85, 90, 60, 78])\nreport(\"2組\", [88, 92, 75, 81, 69])",
   "check": "sorted\\(values\\)",
   "hint": "ヒント：s = sorted(values) として s[len(s)//2] が中央値です。print を足しましょう。",
   "steps": [
    "実行してレポートを見る",
    "中央値の表示を足す",
    "2クラス分出るか確認する"
   ],
   "quiz": {
    "q": "関数にまとめる利点は？",
    "options": [
     "遅くなる",
     "再利用できる",
     "データが消える"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「データの活用」実践",
   "fun": "自由チャレンジ：「分析レポートを実践する」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-71",
   "num": 71,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "探索の速さを比べる",
   "guide": "ナビです。同じ探索でも、比べた回数を数えると速さの違いが数字で見えます。線形探索と二分探索を比べよう。",
   "mission": "ミッション：target を 777 に変えて、比べた回数の差を見ましょう",
   "chips": [
    "計算量",
    "探索",
    "比較回数"
   ],
   "file": "main.py",
   "code": "data = list(range(0, 2000, 2))\ntarget = 500\ncount = 0\nfor v in data:\n    count = count + 1\n    if v == target:\n        break\nprint(\"線形探索\", count, \"回\")\nlo, hi, count2 = 0, len(data) - 1, 0\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    count2 = count2 + 1\n    if data[mid] == target:\n        break\n    elif data[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(\"二分探索\", count2, \"回\")",
   "check": "target\\s*=\\s*777",
   "hint": "ヒント：target = 500 を 777 に変えます。ただし偶数だけのデータなので見つからない点にも注目ですね。778なら見つかります。",
   "steps": [
    "実行して回数を比べる",
    "target を変える",
    "差がどう変わるか見る"
   ],
   "quiz": {
    "q": "データが2倍になると二分探索の回数は？",
    "options": [
     "2倍になる",
     "変わらない",
     "約1回増える"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「探索の速さを比べる」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-72",
   "num": 72,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "整列の速さを比べる",
   "guide": "ナビです。バブルソートは隣同士を比べ続ける方法です。比較回数を数えると、データが増えたときの大変さが分かるね。",
   "mission": "ミッション：data に 9 を追加して、比較回数の増え方を見ましょう",
   "chips": [
    "バブルソート",
    "比較回数",
    "計算量"
   ],
   "file": "main.py",
   "code": "data = [5, 2, 8, 1, 7, 3]\ncount = 0\nn = len(data)\nfor i in range(n):\n    for j in range(n - 1 - i):\n        count = count + 1\n        if data[j] > data[j + 1]:\n            data[j], data[j + 1] = data[j + 1], data[j]\nprint(data)\nprint(\"比較\", count, \"回\")",
   "check": "data\\s*=\\s*\\[[^\\]]*9[^\\]]*\\]",
   "hint": "ヒント：data のリストに 9 を足します。要素が1つ増えると比較は何回増えるかな。",
   "steps": [
    "実行して比較回数を見る",
    "9を追加する",
    "回数の増え方を確認する"
   ],
   "quiz": {
    "q": "要素数がnのバブルソート比較回数はおよそ？",
    "options": [
     "n×n/2回",
     "n回",
     "1回"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「整列の速さを比べる」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-73",
   "num": 73,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "選択ソート",
   "guide": "ナビです。選択ソートは、残りの中で一番小さいものを選んで前に置く方法です。トランプを並べる感覚に近いね。",
   "mission": "ミッション：data の並びを逆順 [9, 7, 5, 3, 1] に変えて実行しましょう",
   "chips": [
    "選択ソート",
    "最小値",
    "交換"
   ],
   "file": "main.py",
   "code": "data = [4, 2, 7, 1, 5]\nfor i in range(len(data)):\n    m = i\n    for j in range(i + 1, len(data)):\n        if data[j] < data[m]:\n            m = j\n    data[i], data[m] = data[m], data[i]\n    print(i + 1, \"回目\", data)",
   "check": "data\\s*=\\s*\\[9,\\s*7,\\s*5,\\s*3,\\s*1\\]",
   "hint": "ヒント：data = [9, 7, 5, 3, 1] に書き換えるよ。",
   "steps": [
    "実行して途中経過を見る",
    "逆順データに変える",
    "並び替わる過程を追う"
   ],
   "quiz": {
    "q": "選択ソートで毎回選ぶのは？",
    "options": [
     "一番大きい値",
     "一番小さい値",
     "真ん中"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「選択ソート」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-74",
   "num": 74,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "再帰の計算回数を数える",
   "guide": "ナビです。フィボナッチを素朴に再帰すると、同じ計算を何度も繰り返します。呼び出し回数を数えて確かめよう。",
   "mission": "ミッション：fib(15) に変えて、呼び出し回数の増え方を見ましょう",
   "chips": [
    "再帰",
    "フィボナッチ",
    "計算回数"
   ],
   "file": "main.py",
   "code": "calls = 0\ndef fib(n):\n    global calls\n    calls = calls + 1\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(\"fib(10) =\", fib(10))\nprint(\"呼び出し\", calls, \"回\")",
   "check": "fib\\(15\\)",
   "hint": "ヒント：fib(10) の2か所を fib(15) に変えます。回数が一気に増えるはずです。",
   "steps": [
    "実行して回数を見る",
    "fib(15) に変える",
    "増え方を確認する"
   ],
   "quiz": {
    "q": "素朴な再帰フィボナッチの問題は？",
    "options": [
     "答えが違う",
     "メモリ不足だけ",
     "同じ計算の繰り返し"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「再帰の計算回数を数える」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-75",
   "num": 75,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "メモ化で速くする",
   "guide": "ナビです。計算結果を覚えておくメモ化を使うと、再帰の無駄が消えます。辞書に結果を保存しましょう。",
   "mission": "ミッション：fib(50) を計算して、メモ化の速さを体感しましょう",
   "chips": [
    "メモ化",
    "辞書",
    "高速化"
   ],
   "file": "main.py",
   "code": "memo = {0: 0, 1: 1}\ndef fib(n):\n    if n in memo:\n        return memo[n]\n    memo[n] = fib(n - 1) + fib(n - 2)\n    return memo[n]\n\nprint(\"fib(30) =\", fib(30))\nprint(\"覚えた数\", len(memo))",
   "check": "fib\\(50\\)",
   "hint": "ヒント：fib(30) を fib(50) に変えます。メモ化なしでは終わらない大きさですね。",
   "steps": [
    "実行して結果を見る",
    "fib(50) に変える",
    "すぐ終わるか確認する"
   ],
   "quiz": {
    "q": "メモ化とは？",
    "options": [
     "結果を覚えて再利用",
     "メモを書く",
     "消去する"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「メモ化で速くする」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-76",
   "num": 76,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "動的計画法の入口（階段）",
   "guide": "ナビです。階段の上り方は、1段前と2段前の合計で決まります。小さい答えを積み上げるのが動的計画法ですね。",
   "mission": "ミッション：階段を 20 段に変えて、上り方の数を求めよう",
   "chips": [
    "動的計画法",
    "漸化式",
    "表"
   ],
   "file": "main.py",
   "code": "n = 10\nways = [0] * (n + 1)\nways[0] = 1\nways[1] = 1\nfor i in range(2, n + 1):\n    ways[i] = ways[i - 1] + ways[i - 2]\nprint(n, \"段の上り方\", ways[n], \"通り\")",
   "check": "n\\s*=\\s*20",
   "hint": "ヒント：n = 10 を 20 に変えます。",
   "steps": [
    "実行して通り数を見る",
    "20段に変える",
    "数の増え方を確認する"
   ],
   "quiz": {
    "q": "動的計画法の考え方は？",
    "options": [
     "全部試す",
     "小さい答えを積み上げる",
     "運に任せる"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「動的計画法の入口（階段）」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-77",
   "num": 77,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "貪欲法でお釣りを出す",
   "guide": "ナビです。大きい硬貨から使う貪欲法は、お釣り計算の定番です。日本の硬貨ではこれで最小枚数になります。",
   "mission": "ミッション：お釣りを 786 円に変えて、硬貨の組み合わせを出そう",
   "chips": [
    "貪欲法",
    "硬貨",
    "割り算"
   ],
   "file": "main.py",
   "code": "change = 486\ncoins = [500, 100, 50, 10, 5, 1]\nfor coin in coins:\n    num = change // coin\n    change = change % coin\n    if num > 0:\n        print(coin, \"円\", num, \"枚\")",
   "check": "change\\s*=\\s*786",
   "hint": "ヒント：change = 486 を 786 に変えます。500円硬貨が使われるね。",
   "steps": [
    "実行して組み合わせを見る",
    "786円に変える",
    "枚数を確認する"
   ],
   "quiz": {
    "q": "貪欲法とは？",
    "options": [
     "全部試す",
     "ランダムに選ぶ",
     "その場で一番良い選択を繰り返す"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「貪欲法でお釣りを出す」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-78",
   "num": 78,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "モデル化とシミュレーション",
   "guide": "ナビです。現実を数式で表すのがモデル化です。感染が広がる様子を、簡単なルールでシミュレーションしましょう。",
   "mission": "ミッション：感染率 rate を 0.3 に変えて、広がり方の違いを見ましょう",
   "chips": [
    "モデル化",
    "シミュレーション",
    "情報I"
   ],
   "file": "main.py",
   "code": "people = 1000\ninfected = 1\nrate = 0.2\nfor day in range(1, 11):\n    new = int(infected * rate * (people - infected) / people * 10)\n    infected = min(people, infected + new)\n    print(day, \"日目 感染者\", infected)",
   "check": "rate\\s*=\\s*0\\.3",
   "hint": "ヒント：rate = 0.2 を 0.3 に変えます。",
   "steps": [
    "実行して広がりを見る",
    "rate を0.3に変える",
    "10日目の人数を比べる"
   ],
   "quiz": {
    "q": "モデル化とは？",
    "options": [
     "現実を数式やルールで表す",
     "模型を作る",
     "写真を撮る"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「モデル化とシミュレーション」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-79",
   "num": 79,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "待ち行列シミュレーション",
   "guide": "ナビです。レジの待ち時間もシミュレーションできます。到着と処理のバランスで、列の長さがどう変わるか見ましょう。",
   "mission": "ミッション：レジを2台（処理能力 process = 6）に変えて、列の変化を見ましょう",
   "chips": [
    "待ち行列",
    "シミュレーション",
    "モデル"
   ],
   "file": "main.py",
   "code": "queue = 0\narrivals = [4, 5, 3, 6, 4, 5, 3, 4]\nprocess = 3\nfor t, a in enumerate(arrivals, 1):\n    queue = queue + a\n    done = min(queue, process)\n    queue = queue - done\n    print(t, \"分目 列\", queue, \"人\")",
   "check": "process\\s*=\\s*6",
   "hint": "ヒント：process = 3 を 6 に変えます。列がたまらなくなるはずです。",
   "steps": [
    "実行して列の長さを見る",
    "処理能力を6に変える",
    "列が減るか確認する"
   ],
   "quiz": {
    "q": "列が伸び続ける条件は？",
    "options": [
     "処理が速い",
     "到着が処理より多い",
     "人がいない"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「待ち行列シミュレーション」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-80",
   "num": 80,
   "chapter": "章10 情報I・アルゴリズム",
   "title": "計算量のまとめ",
   "guide": "ナビです。アルゴリズムの速さは、データ量nに対して回数がどう増えるかで表します。n、n log n、nの2乗を比べてみましょう。",
   "mission": "ミッション：n を 10000 に変えて、差の大きさを実感しましょう",
   "chips": [
    "計算量",
    "オーダー",
    "情報I"
   ],
   "file": "main.py",
   "code": "import math\nn = 1000\nprint(\"n\", n)\nprint(\"n log n\", int(n * math.log2(n)))\nprint(\"nの2乗\", n * n)",
   "check": "n\\s*=\\s*10000",
   "hint": "ヒント：n = 1000 を 10000 に変えます。nの2乗だけ桁違いに増えるね。",
   "steps": [
    "実行して3つを比べる",
    "n を10000に変える",
    "差を確認する"
   ],
   "quiz": {
    "q": "一番速く増える（大変な）のは？",
    "options": [
     "n",
     "n log n",
     "nの2乗"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I アルゴリズムと計算量",
   "fun": "自由チャレンジ：「計算量のまとめ」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-81",
   "num": 81,
   "chapter": "章11 自動化・テキスト処理",
   "title": "ログのレベルを数える",
   "guide": "ナビです。システムのログは行の先頭で種類が分かります。startswith で数えると、エラーの多さが一目で分かるね。",
   "mission": "ミッション：log に \"ERROR: ディスク不足\" の行を追加しましょう",
   "chips": [
    "ログ",
    "startswith",
    "集計"
   ],
   "file": "main.py",
   "code": "log = \"\"\"INFO: 起動しました\nWARN: 容量が少なめです\nINFO: 保存しました\nERROR: 接続できません\nINFO: 終了しました\"\"\"\ncounts = {}\nfor line in log.splitlines():\n    level = line.split(\":\")[0]\n    counts[level] = counts.get(level, 0) + 1\nprint(counts)",
   "check": "ERROR: ディスク不足",
   "hint": "ヒント：log の文字列の中に新しい行を足します。三重引用符の中に書くのがポイントですね。",
   "steps": [
    "実行して集計を見る",
    "ERROR行を追加する",
    "ERRORが2になるか確認する"
   ],
   "quiz": {
    "q": "line.split(\":\")[0] で取れるのは？",
    "options": [
     "レベルの部分",
     "本文",
     "行番号"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「ログのレベルを数える」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-82",
   "num": 82,
   "chapter": "章11 自動化・テキスト処理",
   "title": "CSV風データを読み解く",
   "guide": "ナビです。CSVはカンマ区切りの表データです。split で分ければ、ファイルがなくても文字列で練習できるね。",
   "mission": "ミッション：csv に \"佐藤,88\" の行を追加して、平均を計算し直しましょう",
   "chips": [
    "CSV",
    "split",
    "表データ"
   ],
   "file": "main.py",
   "code": "csv = \"名前,点数\\n田中,80\\n鈴木,92\\n高橋,75\"\nlines = csv.splitlines()\ntotal = 0\nfor line in lines[1:]:\n    name, score = line.split(\",\")\n    total = total + int(score)\n    print(name, score)\nprint(\"平均\", total / (len(lines) - 1))",
   "check": "csv\\s*=\\s*\"[^\"]*佐藤,88",
   "hint": "ヒント：csv の文字列末尾に \\n佐藤,88 を足します。",
   "steps": [
    "実行して平均を見る",
    "佐藤の行を足す",
    "平均が変わるか確認する"
   ],
   "quiz": {
    "q": "lines[1:] は何を除いている？",
    "options": [
     "最後の行",
     "見出し行",
     "名前"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「CSV風データを読み解く」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-83",
   "num": 83,
   "chapter": "章11 自動化・テキスト処理",
   "title": "CSV風データを作る",
   "guide": "ナビです。逆に、データからCSV文字列を作ることもできます。join でつなぐと、表計算ソフトで開ける形になります。",
   "mission": "ミッション：rows に [\"みかん\", 120] を追加しましょう",
   "chips": [
    "CSV",
    "join",
    "出力"
   ],
   "file": "main.py",
   "code": "rows = [[\"りんご\", 150], [\"バナナ\", 100], [\"ぶどう\", 300]]\nlines = [\"商品,値段\"]\nfor name, price in rows:\n    lines.append(name + \",\" + str(price))\nprint(\"\\n\".join(lines))",
   "check": "\\[\\\"みかん\\\",\\s*120\\]",
   "hint": "ヒント：rows に [\"みかん\", 120] を足します。",
   "steps": [
    "実行してCSVを見る",
    "みかんの行を足す",
    "出力に行が増えるか確認する"
   ],
   "quiz": {
    "q": "str(price) が必要な理由は？",
    "options": [
     "計算のため",
     "並べ替えのため",
     "文字列とつなぐため"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「CSV風データを作る」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-84",
   "num": 84,
   "chapter": "章11 自動化・テキスト処理",
   "title": "f文字列で整形する",
   "guide": "ナビです。f文字列を使うと、値の埋め込みと桁そろえが一度にできます。表をきれいに表示しましょう。",
   "mission": "ミッション：値段の表示を {price:,} 円に変えて、カンマ区切りにしましょう",
   "chips": [
    "f文字列",
    "整形",
    "桁そろえ"
   ],
   "file": "main.py",
   "code": "items = [(\"ノート\", 1200), (\"ペン\", 150), (\"消しゴム\", 80)]\nfor name, price in items:\n    print(f\"{name:6} {price:5}円\")",
   "check": "\\{price:,\\}",
   "hint": "ヒント：{price:5} を {price:,} に変えます。1200 が 1,200 になります。",
   "steps": [
    "実行して表を見る",
    "カンマ区切りに変える",
    "表示を確認する"
   ],
   "quiz": {
    "q": "f文字列の目印は？",
    "options": [
     "文字列の前の f",
     "末尾の f",
     "#"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「f文字列で整形する」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-85",
   "num": 85,
   "chapter": "章11 自動化・テキスト処理",
   "title": "検索と置換の応用",
   "guide": "ナビです。文章の中の言葉を数えたり置き換えたりするのは自動化の基本です。count と replace を使い分けよう。",
   "mission": "ミッション：置換先を \"GakuCode\" に変えて、文章を書き換えよう",
   "chips": [
    "検索",
    "置換",
    "count"
   ],
   "file": "main.py",
   "code": "text = \"Pythonは楽しい。Pythonで作品を作ろう。Python最高。\"\nprint(\"Pythonの数\", text.count(\"Python\"))\nprint(text.replace(\"Python\", \"プログラミング\"))",
   "check": "replace\\(\\\"Python\\\",\\s*\\\"GakuCode\\\"\\)",
   "hint": "ヒント：replace の2つ目の引数を \"GakuCode\" に変えます。",
   "steps": [
    "実行して数と置換を見る",
    "置換先を変える",
    "文章が変わるか確認する"
   ],
   "quiz": {
    "q": "text.count(\"Python\") は何を返す？",
    "options": [
     "文字数",
     "出現回数",
     "位置"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「検索と置換の応用」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-86",
   "num": 86,
   "chapter": "章11 自動化・テキスト処理",
   "title": "単語の出現回数を数える",
   "guide": "ナビです。文章を単語に分けて数えると、よく出る言葉が分かります。辞書で数えて並べ替えよう。",
   "mission": "ミッション：text に \" cat\" を追加して、cat の回数を増やしましょう",
   "chips": [
    "単語",
    "頻度",
    "辞書"
   ],
   "file": "main.py",
   "code": "text = \"cat dog cat bird dog cat\"\ncounts = {}\nfor word in text.split():\n    counts[word] = counts.get(word, 0) + 1\nfor word in sorted(counts, key=counts.get, reverse=True):\n    print(word, counts[word])",
   "check": "text\\s*=\\s*\\\"[^\\\"]*cat cat\\\"",
   "hint": "ヒント：text の末尾に cat をもう1つ足して \"... cat cat\" の形にしましょう。",
   "steps": [
    "実行して頻度を見る",
    "cat を追加する",
    "回数が4になるか確認する"
   ],
   "quiz": {
    "q": "sorted の reverse=True は？",
    "options": [
     "小さい順",
     "ランダム",
     "大きい順"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「単語の出現回数を数える」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-87",
   "num": 87,
   "chapter": "章11 自動化・テキスト処理",
   "title": "日付文字列を分解する",
   "guide": "ナビです。\"2026-12-28\" のような日付は、split で年・月・日に分けられるよ。数字に直せば計算もできるね。",
   "mission": "ミッション：date を \"2027-01-01\" に変えて表示しましょう",
   "chips": [
    "日付",
    "split",
    "int変換"
   ],
   "file": "main.py",
   "code": "date = \"2026-12-28\"\nyear, month, day = date.split(\"-\")\nprint(year, \"年\", int(month), \"月\", int(day), \"日\")\nprint(\"来年は\", int(year) + 1, \"年\")",
   "check": "date\\s*=\\s*\\\"2027-01-01\\\"",
   "hint": "ヒント：date の文字列を \"2027-01-01\" に書き換えるよ。",
   "steps": [
    "実行して分解結果を見る",
    "日付を変える",
    "来年の表示も確認する"
   ],
   "quiz": {
    "q": "int(month) が必要な場面は？",
    "options": [
     "計算するとき",
     "表示だけのとき",
     "分ける時"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「日付文字列を分解する」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-88",
   "num": 88,
   "chapter": "章11 自動化・テキスト処理",
   "title": "名簿を整形する",
   "guide": "ナビです。名前のリストから敬称付きの名簿を自動で作れます。番号付けと組み合わせると出席簿らしくなります。",
   "mission": "ミッション：敬称を \"さん\" から \"くん\" に変えて表示しましょう",
   "chips": [
    "名簿",
    "enumerate",
    "整形"
   ],
   "file": "main.py",
   "code": "names = [\"田中\", \"鈴木\", \"高橋\"]\nfor i, name in enumerate(names, 1):\n    print(i, \"番\", name + \"さん\")",
   "check": "name\\s*\\+\\s*\"くん\"",
   "hint": "ヒント：name + \"さん\" の部分を \"くん\" に変えます。",
   "steps": [
    "実行して名簿を見る",
    "敬称を変える",
    "全員分変わるか確認する"
   ],
   "quiz": {
    "q": "enumerate(names, 1) の 1 は？",
    "options": [
     "要素数",
     "番号の開始値",
     "ステップ"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「名簿を整形する」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-89",
   "num": 89,
   "chapter": "章11 自動化・テキスト処理",
   "title": "エラー行を分けて処理する",
   "guide": "ナビです。データに数字でない行が混ざることはよくあります。try と except で、止まらずに分けて処理しましょう。",
   "mission": "ミッション：data に \"abc\" を追加して、エラー行として分けられるか見ましょう",
   "chips": [
    "try",
    "except",
    "エラー処理"
   ],
   "file": "main.py",
   "code": "data = [\"80\", \"90\", \"欠席\", \"70\"]\nok, ng = [], []\nfor v in data:\n    try:\n        ok.append(int(v))\n    except ValueError:\n        ng.append(v)\nprint(\"数字\", ok, \"平均\", sum(ok) / len(ok))\nprint(\"数字でない\", ng)",
   "check": "data\\s*=\\s*\\[[^\\]]*\"abc\"",
   "hint": "ヒント：data のリストに \"abc\" を足します。",
   "steps": [
    "実行して分け方を見る",
    "abc を追加する",
    "ng に入るか確認する"
   ],
   "quiz": {
    "q": "except ValueError はいつ動く？",
    "options": [
     "成功したとき",
     "毎回",
     "変換に失敗したとき"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「エラー行を分けて処理する」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-90",
   "num": 90,
   "chapter": "章11 自動化・テキスト処理",
   "title": "自動レポートを生成する",
   "guide": "ナビです。集計結果を文章に埋め込むと、報告書が自動で作れます。毎週のまとめも一瞬ですね。",
   "mission": "ミッション：レポートに最高点 max(scores) の行を追加しましょう",
   "chips": [
    "レポート",
    "自動化",
    "f文字列"
   ],
   "file": "main.py",
   "code": "scores = [72, 88, 95, 64, 81]\navg = sum(scores) / len(scores)\nreport = f\"\"\"週次レポート\n受験者: {len(scores)}人\n平均点: {avg:.1f}点\"\"\"\nprint(report)",
   "check": "max\\(scores\\)",
   "hint": "ヒント：report の中に {max(scores)} を使った行を足します。",
   "steps": [
    "実行してレポートを見る",
    "最高点の行を足す",
    "95が表示されるか確認する"
   ],
   "quiz": {
    "q": "{avg:.1f} の意味は？",
    "options": [
     "小数第1位まで表示",
     "1回だけ表示",
     "1を足す"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I「情報社会の問題解決」自動化",
   "fun": "自由チャレンジ：「自動レポートを生成する」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-91",
   "num": 91,
   "chapter": "章12 総合作品・卒業",
   "title": "卒業制作の企画を決める",
   "guide": "ナビです。最後の章は卒業制作です。まずは企画を辞書にまとめて、作るものを言葉で決めよう。ここが一番大事な工程ですね。",
   "mission": "ミッション：plan の title を自分の作品名に書き換えよう（例: \"単語クイズ\"）",
   "chips": [
    "企画",
    "辞書",
    "卒業制作"
   ],
   "file": "main.py",
   "code": "plan = {\n    \"title\": \"未定\",\n    \"target\": \"クラスメイト\",\n    \"feature\": \"クイズを出して点数を数える\",\n}\nfor key, value in plan.items():\n    print(key, \":\", value)",
   "check": "\\\"title\\\"\\s*:\\s*\\\"(?!未定)[^\\\"]+\\\"",
   "hint": "ヒント：\"未定\" を自分の作品名に書き換えるよ。引用符は残してね。",
   "steps": [
    "実行して企画書を見る",
    "作品名を決めて書き換える",
    "表示を確認する"
   ],
   "quiz": {
    "q": "企画で最初に決めるべきことは？",
    "options": [
     "色だけ",
     "誰に何を作るか",
     "ファイル名"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「卒業制作の企画を決める」を自分のものにしましょう。数字や文字を自分の好きなものに変えて、結果がどう変わるか予想してから実行してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-92",
   "num": 92,
   "chapter": "章12 総合作品・卒業",
   "title": "データ構造を設計する",
   "guide": "ナビです。作品のデータの形を先に決めると、後の実装が迷わないです。クイズなら問題・選択肢・答えの組ですね。",
   "mission": "ミッション：questions に4問目の辞書を追加しましょう",
   "chips": [
    "設計",
    "データ構造",
    "辞書"
   ],
   "file": "main.py",
   "code": "questions = [\n    {\"q\": \"日本の首都は？\", \"a\": \"東京\"},\n    {\"q\": \"水の化学式は？\", \"a\": \"H2O\"},\n    {\"q\": \"1週間は何日？\", \"a\": \"7\"},\n]\nprint(\"問題数\", len(questions))\nfor item in questions:\n    print(item[\"q\"], \"→\", item[\"a\"])",
   "check": "questions\\s*=\\s*\\[(?:[^\\]]*\\\"q\\\"){4}",
   "hint": "ヒント：同じ形の辞書をもう1つ足します。カンマを忘れずにね。",
   "steps": [
    "実行して問題一覧を見る",
    "4問目を追加する",
    "問題数が4になるか確認する"
   ],
   "quiz": {
    "q": "データの形を先に決める利点は？",
    "options": [
     "遅くなる",
     "容量が増える",
     "実装で迷わない"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「データ構造を設計する」を自分のものにしましょう。友だちと見せ合って、どっちの工夫が面白いか話してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-93",
   "num": 93,
   "chapter": "章12 総合作品・卒業",
   "title": "関数に分けて設計する",
   "guide": "ナビです。作品を関数の部品に分けると、直す場所が見つけやすいです。出題・判定・結果表示の3部品にしましょう。",
   "mission": "ミッション：show_result 関数に「満点おめでとう」の表示を追加しましょう（score == total のとき）",
   "chips": [
    "関数分割",
    "設計",
    "部品化"
   ],
   "file": "main.py",
   "code": "def judge(answer, correct):\n    return answer == correct\n\ndef show_result(score, total):\n    print(total, \"問中\", score, \"問正解\")\n\nanswers = [\"東京\", \"H2O\", \"6\"]\ncorrects = [\"東京\", \"H2O\", \"7\"]\nscore = sum(1 for a, c in zip(answers, corrects) if judge(a, c))\nshow_result(score, len(corrects))",
   "check": "if\\s+score\\s*==\\s*total\\s*:[\\s\\S]*満点おめでとう",
   "hint": "ヒント：show_result の中に if score == total: の分岐を足します。",
   "steps": [
    "実行して結果を見る",
    "満点表示を追加する",
    "条件の書き方を確認する"
   ],
   "quiz": {
    "q": "関数に分ける利点は？",
    "options": [
     "直す場所が分かりやすい",
     "行数が必ず減る",
     "速くなる"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「関数に分けて設計する」を自分のものにしましょう。わざと間違えて実行してみましょう。どんなエラーや表示になるか観察するのも勉強です。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-94",
   "num": 94,
   "chapter": "章12 総合作品・卒業",
   "title": "コア機能を実装する",
   "guide": "ナビです。設計ができたら中心の機能から作りましょう。クイズの出題と採点が動けば、作品の骨格は完成ですね。",
   "mission": "ミッション：answers の3つ目を \"7\" に変えて、全問正解にしましょう",
   "chips": [
    "実装",
    "採点",
    "zip"
   ],
   "file": "main.py",
   "code": "questions = [(\"日本の首都は？\", \"東京\"), (\"水の化学式は？\", \"H2O\"), (\"1週間は何日？\", \"7\")]\nanswers = [\"東京\", \"H2O\", \"6\"]\nscore = 0\nfor (q, correct), answer in zip(questions, answers):\n    if answer == correct:\n        score = score + 1\n        print(q, \"正解\")\n    else:\n        print(q, \"不正解 答えは\", correct)\nprint(\"得点\", score, \"/\", len(questions))",
   "check": "answers\\s*=\\s*\\[[^\\]]*\\\"7\\\"[^\\]]*\\]",
   "hint": "ヒント：answers の \"6\" を \"7\" に変えます。",
   "steps": [
    "実行して採点を見る",
    "答えを直して全問正解にする",
    "得点を確認する"
   ],
   "quiz": {
    "q": "zip は何をする？",
    "options": [
     "圧縮する",
     "2つのリストを組にする",
     "並べ替える"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「コア機能を実装する」を自分のものにしましょう。色・名前・テーマを自分の部活や趣味のものに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-95",
   "num": 95,
   "chapter": "章12 総合作品・卒業",
   "title": "表示を整えて仕上げる",
   "guide": "ナビです。同じ機能でも、見出しや区切り線があると作品らしくなります。表示の整形は仕上げの大事な工程ですね。",
   "mission": "ミッション：区切り線を \"=\" * 30 に変えて、見出しを目立たせよう",
   "chips": [
    "表示",
    "整形",
    "仕上げ"
   ],
   "file": "main.py",
   "code": "title = \"単語クイズ\"\nprint(\"-\" * 20)\nprint(\"  \" + title)\nprint(\"-\" * 20)\nprint(\"全3問、がんばろう\")",
   "check": "\\\"=\\\"\\s*\\*\\s*30",
   "hint": "ヒント：\"-\" * 20 を \"=\" * 30 に変えます。2か所あるね。",
   "steps": [
    "実行して見出しを見る",
    "区切り線を変える",
    "見た目を比べる"
   ],
   "quiz": {
    "q": "\"-\" * 20 は何になる？",
    "options": [
     "20から引く",
     "エラー",
     "-が20個"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「表示を整えて仕上げる」を自分のものにしましょう。もっと短く書けないか、もっと速くできないか挑戦してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-96",
   "num": 96,
   "chapter": "章12 総合作品・卒業",
   "title": "テストケースを書く",
   "guide": "ナビです。作った関数が正しいかは、テストで確かめるのが確実です。assert を使うと、違ったらすぐ教えてくれるね。",
   "mission": "ミッション：judge のテストをもう1つ追加しましょう（assert judge(\"a\", \"b\") == False）",
   "chips": [
    "テスト",
    "assert",
    "検証"
   ],
   "file": "main.py",
   "code": "def judge(answer, correct):\n    return answer == correct\n\nassert judge(\"東京\", \"東京\") == True\nassert judge(\"大阪\", \"東京\") == False\nprint(\"テスト合格\")",
   "check": "assert judge\\(\\\"a\\\",\\s*\\\"b\\\"\\) == False",
   "hint": "ヒント：assert の行をもう1つ足します。print の前に書きましょう。",
   "steps": [
    "実行してテスト合格を見る",
    "テストを1つ足す",
    "合格のままか確認する"
   ],
   "quiz": {
    "q": "assert が失敗するとどうなる？",
    "options": [
     "エラーで止まる",
     "無視される",
     "自動で直る"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「テストケースを書く」を自分のものにしましょう。家族や先生に見せて、使ってみた感想を聞いてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-97",
   "num": 97,
   "chapter": "章12 総合作品・卒業",
   "title": "バグを見つけて直す",
   "guide": "ナビです。平均がおかしいときは、途中の値を print して追うのが近道です。合計と件数を確かめよう。",
   "mission": "ミッション：バグを直しましょう。合計を len(scores) で割る式に書き換えよう",
   "chips": [
    "デバッグ",
    "print",
    "平均"
   ],
   "file": "main.py",
   "code": "scores = [80, 90, 100]\ntotal = sum(scores)\nprint(\"合計\", total, \"件数\", len(scores))\navg = total / 2\nprint(\"平均\", avg)",
   "check": "total\\s*/\\s*len\\(scores\\)",
   "hint": "ヒント：total / 2 の 2 を len(scores) に変えます。件数が変わっても正しくなります。",
   "steps": [
    "実行して平均のおかしさに気づく",
    "式を直す",
    "平均90になるか確認する"
   ],
   "quiz": {
    "q": "デバッグの基本は？",
    "options": [
     "全部書き直す",
     "途中の値を表示して追う",
     "運に任せる"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「バグを見つけて直す」を自分のものにしましょう。次に作りたいものを1つメモして、このレッスンの技がどこで使えるか考えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-98",
   "num": 98,
   "chapter": "章12 総合作品・卒業",
   "title": "ユーザーの声を反映する",
   "guide": "ナビです。使ってもらった感想は改善の宝です。「難しすぎる」という声には、ヒント表示の追加で応えよう。",
   "mission": "ミッション：feedback に \"ヒントがほしい\" を追加して、改善リストを増やしましょう",
   "chips": [
    "改善",
    "フィードバック",
    "リスト"
   ],
   "file": "main.py",
   "code": "feedback = [\"問題が難しい\", \"文字が小さい\"]\nimprovements = []\nfor voice in feedback:\n    improvements.append(\"改善: \" + voice)\nfor item in improvements:\n    print(item)",
   "check": "feedback\\s*=\\s*\\[[^\\]]*\"ヒントがほしい\"",
   "hint": "ヒント：feedback のリストに \"ヒントがほしい\" を足します。",
   "steps": [
    "実行して改善リストを見る",
    "声を追加する",
    "リストが増えるか確認する"
   ],
   "quiz": {
    "q": "改善の優先順位を決める材料は？",
    "options": [
     "自分の好みだけ",
     "偶然",
     "ユーザーの声"
    ],
    "answerIndex": 2
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「ユーザーの声を反映する」を自分のものにしましょう。表示される文字を、クイズやなぞなぞに変えてみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-99",
   "num": 99,
   "chapter": "章12 総合作品・卒業",
   "title": "発表用まとめを作る",
   "guide": "ナビです。発表では、作ったもの・工夫・学んだことを短く伝えるのがコツです。まとめをコードで生成してみましょう。",
   "mission": "ミッション：learned に \"テストの書き方\" を追加しましょう",
   "chips": [
    "発表",
    "まとめ",
    "リスト"
   ],
   "file": "main.py",
   "code": "title = \"単語クイズ\"\nlearned = [\"辞書の使い方\", \"関数の分け方\"]\nprint(\"作品:\", title)\nprint(\"学んだこと:\")\nfor item in learned:\n    print(\"- \" + item)",
   "check": "learned\\s*=\\s*\\[[^\\]]*テストの書き方[^\\]]*\\]",
   "hint": "ヒント：learned のリストに \"テストの書き方\" を足します。",
   "steps": [
    "実行してまとめを見る",
    "学んだことを追加する",
    "発表原稿らしくなったか確認する"
   ],
   "quiz": {
    "q": "発表で伝えるべき3点は？",
    "options": [
     "作品・工夫・学び",
     "色・形・大きさ",
     "値段・重さ・速さ"
    ],
    "answerIndex": 0
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「発表用まとめを作る」を自分のものにしましょう。値を極端に大きく・小さくしたらどうなるか実験してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  },
  {
   "id": "py-100",
   "num": 100,
   "chapter": "章12 総合作品・卒業",
   "title": "卒業制作の完成と振り返り",
   "guide": "ナビです。Python100レッスンの最後です。作品の完成報告と振り返りをまとめて、コースを締めくくろう。ここまで来た君は、もう立派な作り手ですね。",
   "mission": "ミッション：next_goal を自分の次の目標に書き換えよう（例: \"Webコースも100レッスン\"）",
   "chips": [
    "卒業",
    "振り返り",
    "次の目標"
   ],
   "file": "main.py",
   "code": "name = \"わたし\"\nwork = \"単語クイズ\"\nnext_goal = \"未定\"\nprint(name, \"の卒業制作:\", work)\nprint(\"Python100レッスン修了\")\nprint(\"次の目標:\", next_goal)",
   "check": "next_goal\\s*=\\s*\\\"(?!未定)[^\\\"]+\\\"",
   "hint": "ヒント：\"未定\" を自分の言葉に書き換えるよ。",
   "steps": [
    "実行して完成報告を見る",
    "次の目標を書く",
    "100レッスン修了を確認する"
   ],
   "quiz": {
    "q": "プログラミングを続けるコツは？",
    "options": [
     "暗記だけ",
     "作りたいものを作り続ける",
     "一度で完璧を目指す"
    ],
    "answerIndex": 1
   },
   "curriculum": "高校・情報I 総合・発表",
   "fun": "自由チャレンジ：「卒業制作の完成と振り返り」を自分のものにしましょう。自分だけのルールや条件を1つ追加してみましょう。",
   "choice": [
    "A. まずはミッション通り完成させる",
    "B. 先に自由チャレンジで遊んでからミッションに戻る"
   ]
  }
 ]
};
