// GakuCode レッスンデータ（Web 50 + Python 50 = 100レッスン）。
// QUREO（テキストプログラミング）のスモールステップ構成を参考に、教材は完全オリジナル。
window.GAKUCODE_LESSONS = {
 "web": [
  {
   "id": "web-1",
   "num": 1,
   "chapter": "章1 HTMLの基礎",
   "title": "見出しを書く",
   "guide": "ナビ「Webページの文章には、見出しと本文の区別があるよ。いちばん大きな見出しは h1 タグ、その次は h2 タグで書くんだ。見出しがあると、読む人が『ここには何が書いてあるか』をすぐ見つけられるよ。」",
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
     "<p>",
     "<h1>",
     "<br>"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-2",
   "num": 2,
   "chapter": "章1 HTMLの基礎",
   "title": "段落と改行",
   "guide": "ナビ「文章のまとまりは p タグで段落にするよ。でも、コードの中で改行しても、ブラウザでは1行につながって表示されてしまうんだ。途中で改行したいときは br タグを使うよ。」",
   "mission": "ミッション：1つ目の段落の文の途中に <br> を入れて、2行に分けて表示しよう",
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
     "<br>",
     "<hr>",
     "<p>"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-3",
   "num": 3,
   "chapter": "章1 HTMLの基礎",
   "title": "リンクを作る",
   "guide": "ナビ「Webページ同士はリンクでつながっているよ。a タグの href 属性に行き先のアドレスを書くと、クリックできる文字になるんだ。href を書き忘れると、ただの文字になってしまうよ。」",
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
   }
  },
  {
   "id": "web-4",
   "num": 4,
   "chapter": "章1 HTMLの基礎",
   "title": "画像を入れる",
   "guide": "ナビ「画像は img タグで入れるよ。src に画像の場所、alt には画像が見えない人のための説明を書くんだ。width で横幅も変えられるよ。」",
   "mission": "ミッション：img タグの width を 200 に変えて、画像を大きく表示しよう",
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
   }
  },
  {
   "id": "web-5",
   "num": 5,
   "chapter": "章1 HTMLの基礎",
   "title": "リストを作る",
   "guide": "ナビ「持ち物や係の一覧みたいに、並べたいものはリストにすると見やすいよ。ul がリスト全体、li が1つ1つの項目だよ。番号付きにしたいときは ol を使うんだ。」",
   "mission": "ミッション：委員会リストに「図書委員」を li タグで追加して、4項目にしよう",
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
     "<li>",
     "<ol>"
    ],
    "answerIndex": 2
   }
  },
  {
   "id": "web-6",
   "num": 6,
   "chapter": "章1 HTMLの基礎",
   "title": "表を作る",
   "guide": "ナビ「時間割みたいな表は table タグで作るよ。tr が横1行、th が見出しのマス、td が普通のマスだよ。行を増やすときは tr のまとまりを増やすんだ。」",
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
     "<tr>",
     "<th>"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-7",
   "num": 7,
   "chapter": "章2 CSSでデザイン",
   "title": "文字に色を付ける",
   "guide": "ナビ「見た目を変えるのは CSS の仕事だよ。style タグの中に『どのタグを、どう変えるか』を書くんだ。文字の色は color で指定するよ。色の名前でも、#から始まる番号でも書けるんだ。」",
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
     "font-color: red;",
     "color: red;",
     "text: red;"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-8",
   "num": 8,
   "chapter": "章2 CSSでデザイン",
   "title": "文字の大きさ",
   "guide": "ナビ「文字の大きさは font-size で変えられるよ。単位は px（ピクセル）を使うことが多いんだ。大事な数字や見出しを大きくすると、目立たせたいものが一目で分かるよ。」",
   "mission": "ミッション：スコアの数字（.score）の font-size を 32px にして大きく表示しよう",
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
   }
  },
  {
   "id": "web-9",
   "num": 9,
   "chapter": "章2 CSSでデザイン",
   "title": "余白を整える",
   "guide": "ナビ「文字がぎゅうぎゅうに詰まっていると読みにくいよね。箱の内側の余白は padding、外側の余白は margin で空けられるよ。余白があるだけで、ページはぐっと読みやすくなるんだ。」",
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
     "padding",
     "border"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-10",
   "num": 10,
   "chapter": "章2 CSSでデザイン",
   "title": "横に並べる",
   "guide": "ナビ「カードや写真を横に並べたいときは、親の箱に display: flex と書くのが定番だよ。中のものが横一列に並んで、gap で間隔も空けられるんだ。」",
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
   }
  },
  {
   "id": "web-11",
   "num": 11,
   "chapter": "章2 CSSでデザイン",
   "title": "カードを作る",
   "guide": "ナビ「カードらしい見た目は、角の丸みと影で作れるよ。border-radius で角を丸く、box-shadow で影を付けると、紙のカードが浮いているように見えるんだ。」",
   "mission": "ミッション：図書カード（.book）に border-radius: 16px を書いて、角を丸くしよう",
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
   }
  },
  {
   "id": "web-12",
   "num": 12,
   "chapter": "章2 CSSでデザイン",
   "title": "自己紹介ページ",
   "guide": "ナビ「章2の仕上げに、自己紹介ページを作ろう。見出し・段落・リスト・色・余白、これまで習ったものを全部使うよ。自分のページになると、CSSの効果がよく分かるはずだよ。」",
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
     "background",
     "font-size"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-13",
   "num": 13,
   "chapter": "章3 JavaScriptの基礎",
   "title": "変数を使う",
   "guide": "ナビ「ここから JavaScript でページを動かすよ。変数は、名前の付いた箱みたいなもの。let score = 50 と書くと、score という箱に 50 が入るんだ。箱の中身を変えれば、表示も変わるよ。」",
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
   }
  },
  {
   "id": "web-14",
   "num": 14,
   "chapter": "章3 JavaScriptの基礎",
   "title": "ボタンで動かす",
   "guide": "ナビ「ボタンが押されたときに何かさせるには、onclick に『やること』を書くよ。押す前は静かなページでも、押した瞬間に文字が変わる。ここがWebアプリの入り口だよ。」",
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
   }
  },
  {
   "id": "web-15",
   "num": 15,
   "chapter": "章3 JavaScriptの基礎",
   "title": "条件で分ける",
   "guide": "ナビ「『暑かったら半袖、そうでなければ長袖』みたいに、条件で動きを変えるのが if 文だよ。条件が成り立つときと、成り立たないとき（else）で、違う処理ができるんだ。」",
   "mission": "ミッション：変数 temp を 28 から 35 に変えて、「暑い！水分補給をしよう」と表示させよう",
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
     "else の中",
     "どちらも実行されない"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-16",
   "num": 16,
   "chapter": "章3 JavaScriptの基礎",
   "title": "繰り返す",
   "guide": "ナビ「同じことを何回も書くのは大変だよね。for 文を使うと、決まった回数だけ処理を繰り返せるよ。星を3個出すのも10個出すのも、数字を変えるだけなんだ。」",
   "mission": "ミッション：for 文の条件 i < 3 を i < 10 に変えて、星を10個表示しよう",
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
     "4回",
     "5回",
     "6回"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-17",
   "num": 17,
   "chapter": "章3 JavaScriptの基礎",
   "title": "入力を受け取る",
   "guide": "ナビ「input タグで、使う人が文字を入力できるよ。入力された文字は .value で取り出せるんだ。名前を入れたら挨拶が返ってくる、みたいな仕組みが作れるよ。」",
   "mission": "ミッション：挨拶文に nameInput.value を使って、入力した名前で挨拶できるようにしよう",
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
   }
  },
  {
   "id": "web-18",
   "num": 18,
   "chapter": "章3 JavaScriptの基礎",
   "title": "おみくじ作り",
   "guide": "ナビ「章3の仕上げはおみくじだよ。Math.random() でランダムな数を作って、配列から運勢を1つ選ぶんだ。押すたびに結果が変わるのが楽しいところだよ。」",
   "mission": "ミッション：運勢の配列に「中吉」を追加して、4種類の運勢が出るようにしよう",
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
     "Math.random()",
     "Math.floor()",
     "Math.max()"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-19",
   "num": 19,
   "chapter": "章4 JavaScript応用",
   "title": "配列を使う",
   "guide": "ナビ「配列は、たくさんの値を1つの変数にまとめて入れる仕組みだよ。番号は0から始まるのがポイント。push を使うと、後から項目を追加することもできるんだ。」",
   "mission": "ミッション：subjects.push('理科') を書いて、教科リストに理科を追加しよう",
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
     "subjects[1]",
     "subjects[0]",
     "subjects.first"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-20",
   "num": 20,
   "chapter": "章4 JavaScript応用",
   "title": "オブジェクト",
   "guide": "ナビ「オブジェクトは、名前と値のペアをまとめたものだよ。生徒1人分の『名前・学年・部活』みたいに、関係のある情報を1つにまとめられるんだ。取り出すときは student.name のように書くよ。」",
   "mission": "ミッション：student オブジェクトに club: '吹奏楽部' を追加して、部活も表示されるようにしよう",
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
   }
  },
  {
   "id": "web-21",
   "num": 21,
   "chapter": "章4 JavaScript応用",
   "title": "関数にまとめる",
   "guide": "ナビ「同じ処理を何回も使うときは、関数にまとめると便利だよ。名前を付けておけば、呼ぶだけで実行できるんだ。引数で値を渡して、return で結果を返すこともできるよ。」",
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
     "return",
     "send"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-22",
   "num": 22,
   "chapter": "章4 JavaScript応用",
   "title": "タイマー",
   "guide": "ナビ「setInterval を使うと、決まった間隔で処理を繰り返せるよ。時計やカウントダウンが作れるんだ。止めたいときは clearInterval を使うよ。」",
   "mission": "ミッション：カウントが5になったら止まるように、if (count >= 5) で clearInterval を呼ぶ処理を追加しよう",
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
     "0.1秒",
     "1秒",
     "10秒"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-23",
   "num": 23,
   "chapter": "章4 JavaScript応用",
   "title": "クイズ作り",
   "guide": "ナビ「クイズアプリは、問題・選択肢・正解判定の組み合わせだよ。選んだ答えと正解を === で比べれば、正解かどうかが分かるんだ。」",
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
   }
  },
  {
   "id": "web-24",
   "num": 24,
   "chapter": "章4 JavaScript応用",
   "title": "ミニゲーム",
   "guide": "ナビ「章4の仕上げはクリックゲームだよ。ボタンを押すたびにスコアが増える仕組みは、変数と onclick の組み合わせ。増える量を変えれば、ゲームのバランスも変えられるんだ。」",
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
     "score = score + 1;",
     "score + 1 = score;",
     "1 + score;"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-25",
   "num": 25,
   "chapter": "章5 作品づくり",
   "title": "計算機",
   "guide": "ナビ「章5は作品づくりだよ。まずは計算機。入力欄から数字を取り出して、Number() で数値に変えてから計算するのがポイント。文字のまま足すと、くっついてしまうから注意だよ。」",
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
     "String()",
     "Number()",
     "Boolean()"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-26",
   "num": 26,
   "chapter": "章5 作品づくり",
   "title": "ToDoリスト",
   "guide": "ナビ「ToDoリストは、項目を追加して、終わったら消せるのが便利だね。要素を消すには remove() を使うよ。クリックした項目そのものを消す書き方を覚えよう。」",
   "mission": "ミッション：項目をクリックしたら消えるように、li の onclick で this.remove() を呼ぶ処理を追加しよう",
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
     "document.createElement()",
     "document.make()",
     "new Element()"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-27",
   "num": 27,
   "chapter": "章5 作品づくり",
   "title": "じゃんけんゲーム",
   "guide": "ナビ「じゃんけんは、勝ち負けの条件をどう書くかが勝負だよ。『自分がグーで、相手がチョキ』のように、2つの条件を &&（かつ）でつなぐんだ。」",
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
     "&&",
     "!="
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-28",
   "num": 28,
   "chapter": "章5 作品づくり",
   "title": "タイピングゲーム",
   "guide": "ナビ「タイピングゲームは、お題の単語と入力を比べるだけでも作れるよ。単語の配列を増やすほど、ゲームらしくなるんだ。まずは単語を増やしてみよう。」",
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
     "onclick",
     "oninput",
     "onload"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-29",
   "num": 29,
   "chapter": "章5 作品づくり",
   "title": "クラス紹介サイト",
   "guide": "ナビ「本物のサイトみたいに、メニューから各コーナーへ飛べるようにしよう。リンクの href に #名前 と書いて、飛び先に id='名前' を付けると、ページ内ジャンプができるよ。」",
   "mission": "ミッション：「行事」のコーナーに id='events' を付けて、メニューから飛べるようにしよう",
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
   }
  },
  {
   "id": "web-30",
   "num": 30,
   "chapter": "章5 作品づくり",
   "title": "作品発表",
   "guide": "ナビ「最後は作品発表のページだよ。作った作品の紹介に加えて、『工夫した点』を書くと、見る人に良さが伝わるんだ。プログラミングは、作ることと伝えることの両方が大事だよ。」",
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
     "工夫した点を言葉で説明する",
     "何も書かない"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-31",
   "num": 31,
   "chapter": "章6 データとAPI風の扱い",
   "title": "JSON風データを読む",
   "guide": "ナビ「本物のWebアプリは、サーバーからデータを受け取って表示しているよ。そのデータの形が JSON だよ。ここでは通信なしで、配列とオブジェクトの組み合わせとしてデータを扱ってみよう。」",
   "mission": "ミッション：本のデータ配列に { title: '海の図鑑', price: 1200 } を追加しよう",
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
     "文字列だけ",
     "{ title: '...', price: 100 } のようなオブジェクト",
     "数字だけ"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-32",
   "num": 32,
   "chapter": "章6 データとAPI風の扱い",
   "title": "データを一覧表示する",
   "guide": "ナビ「データが増えても、map を使えば一気にHTMLに変えられるよ。map は『配列の1つ1つを別の形に変換する』道具。変換したものを join でつなげて表示するのが定番だよ。」",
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
   }
  },
  {
   "id": "web-33",
   "num": 33,
   "chapter": "章6 データとAPI風の扱い",
   "title": "キーワード検索",
   "guide": "ナビ「検索機能は filter の出番だよ。filter は、条件に合うものだけを残す道具。includes を使えば『文字が含まれているか』で絞り込めるんだ。」",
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
     "filter",
     "join"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-34",
   "num": 34,
   "chapter": "章6 データとAPI風の扱い",
   "title": "並べ替え表示",
   "guide": "ナビ「値段の安い順、みたいな並べ替えは sort でできるよ。数字の並べ替えでは、(a, b) => a.price - b.price のように『比べ方』を教えるのがポイントだよ。」",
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
   }
  },
  {
   "id": "web-35",
   "num": 35,
   "chapter": "章6 データとAPI風の扱い",
   "title": "カテゴリで絞り込む",
   "guide": "ナビ「プルダウンでカテゴリを選んで絞り込むのは、買い物サイトでもよく見る仕組みだよ。select の value を読み取って、filter と組み合わせるんだ。」",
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
   }
  },
  {
   "id": "web-36",
   "num": 36,
   "chapter": "章6 データとAPI風の扱い",
   "title": "合計を計算する",
   "guide": "ナビ「合計金額みたいに、配列の値を1つにまとめるのは reduce の仕事だよ。『これまでの合計』に1つずつ足していくイメージだね。買い物かごの合計表示に使えるよ。」",
   "mission": "ミッション：reduce を使って、本の値段の合計を計算して表示しよう",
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
     "reduce",
     "filter",
     "slice"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-37",
   "num": 37,
   "chapter": "章6 データとAPI風の扱い",
   "title": "もっと見るボタン",
   "guide": "ナビ「一覧が長いときは、最初は少しだけ見せて『もっと見る』で増やすのが親切だね。slice で配列の一部を取り出して、表示する件数を管理するんだ。」",
   "mission": "ミッション：slice(0, visible) を使って、表示件数ぶんだけ項目を表示しよう",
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
   }
  },
  {
   "id": "web-38",
   "num": 38,
   "chapter": "章6 データとAPI風の扱い",
   "title": "お気に入りボタン",
   "guide": "ナビ「ハートを押すと色が付く『お気に入り』は、classList.toggle で作れるよ。クラスを付けたり外したりするだけで、見た目が切り替わるんだ。CSSとJavaScriptの連携だね。」",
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
     "classList.toggle()",
     "classList.change()",
     "classList.switch()"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-39",
   "num": 39,
   "chapter": "章6 データとAPI風の扱い",
   "title": "フォームの入力チェック",
   "guide": "ナビ「名前が空っぽのまま送信されたら困るよね。送信前に『入力されているか』をチェックして、ダメならメッセージを出すのがフォーム検証だよ。本物のサイトでも必ずやっていることだよ。」",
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
     "trim()",
     "cut()",
     "clean()"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-40",
   "num": 40,
   "chapter": "章6 データとAPI風の扱い",
   "title": "データを表で表示する",
   "guide": "ナビ「章6の仕上げに、データを表（table）で表示しよう。管理画面みたいな一覧はこの形が多いよ。データが増えても、map が行を自動で作ってくれるんだ。」",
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
     "<thead>",
     "<tbody>",
     "<tfoot>"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-41",
   "num": 41,
   "chapter": "章7 本格作品づくり",
   "title": "タブで画面を切り替える",
   "guide": "ナビ「本格的な作品では、タブで画面を切り替えることが多いよ。仕組みはシンプルで、見せたい画面だけ display: block、ほかは display: none にするだけだよ。」",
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
     "display: none;",
     "display: hidden;",
     "visible: off;"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-42",
   "num": 42,
   "chapter": "章7 本格作品づくり",
   "title": "データを保存する",
   "guide": "ナビ「ページを閉じたら消えてしまうのは不便だよね。localStorage を使うと、ブラウザの中にデータを保存できるよ。保存は setItem、取り出しは getItem だよ。」",
   "mission": "ミッション：入力した名前を localStorage に 'myName' というキーで保存しよう",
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
     "setItem()",
     "saveItem()",
     "putItem()"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-43",
   "num": 43,
   "chapter": "章7 本格作品づくり",
   "title": "保存したデータを読み出す",
   "guide": "ナビ「保存したデータは getItem で取り出せるよ。ページを開いたときに読み出せば、『前回の続き』が作れるんだ。保存されていないときは null が返ることも覚えておこう。」",
   "mission": "ミッション：ページを開いたときに localStorage から 'myName' を読み出して表示しよう",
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
     "空文字 ''",
     "null",
     "エラー"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-44",
   "num": 44,
   "chapter": "章7 本格作品づくり",
   "title": "メモアプリを完成させる",
   "guide": "ナビ「配列のようなデータは、そのままでは localStorage に保存できないよ。JSON.stringify で文字列に変えて保存し、JSON.parse で戻すんだ。これで本格的なメモアプリが作れるよ。」",
   "mission": "ミッション：メモの配列を JSON.stringify で文字列にして保存しよう",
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
   }
  },
  {
   "id": "web-45",
   "num": 45,
   "chapter": "章7 本格作品づくり",
   "title": "画像ギャラリー",
   "guide": "ナビ「写真ギャラリーは、サムネイルを押すと大きな画像が切り替わる仕組みだよ。img の src を書き換えるだけで実現できるんだ。」",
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
     "src",
     "width"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-46",
   "num": 46,
   "chapter": "章7 本格作品づくり",
   "title": "ポップアップ（モーダル）",
   "guide": "ナビ「画面の上に重なって出る小窓をモーダルと言うよ。仕組みはタブ切替と同じで、クラスを付け外しして表示・非表示を切り替えるんだ。背景を暗くすると本物らしくなるよ。」",
   "mission": "ミッション：「開く」ボタンでモーダルに open クラスを付けて表示しよう",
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
   }
  },
  {
   "id": "web-47",
   "num": 47,
   "chapter": "章7 本格作品づくり",
   "title": "アニメーションを付ける",
   "guide": "ナビ「動きがあると作品が生き生きするよ。transition を書いておくと、大きさや色の変化がなめらかになるんだ。マウスを乗せたとき（:hover）に大きくするのが定番だよ。」",
   "mission": "ミッション：カードにマウスを乗せたら transform: scale(1.1) で少し大きくなるようにしよう",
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
     "transition",
     "animation-name",
     "transform"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-48",
   "num": 48,
   "chapter": "章7 本格作品づくり",
   "title": "スマホでも見やすくする",
   "guide": "ナビ「スマホとパソコンでは画面の幅が違うよね。@media を使うと、『画面が狭いときだけ』別のCSSを適用できるよ。これをレスポンシブ対応と言うんだ。」",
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
     "@media",
     "@screen",
     "@size"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "web-49",
   "num": 49,
   "chapter": "章7 本格作品づくり",
   "title": "誰にでも使いやすく仕上げる",
   "guide": "ナビ「作品の仕上げに、誰にでも使いやすい工夫を入れよう。画像の alt、ボタンの aria-label は、読み上げソフトを使う人に内容を伝えるためのものだよ。プロの現場でも大事にされている考え方だよ。」",
   "mission": "ミッション：お気に入りボタンに aria-label='お気に入りに追加' を付けて、読み上げでも分かるようにしよう",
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
     "見た目を派手にするため",
     "読み上げソフトにボタンの意味を伝えるため",
     "表示を速くするため"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "web-50",
   "num": 50,
   "chapter": "章7 本格作品づくり",
   "title": "最終作品ポートフォリオ",
   "guide": "ナビ「Webコースの最終レッスンだよ。これまで作った作品を1つのポートフォリオページにまとめよう。作品一覧・工夫した点・これから作りたいもの、を書けば発表準備は完成だよ。」",
   "mission": "ミッション：id='works' の作品セクションを追加し、作った作品を2つ以上リストで紹介しよう",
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
     "作品と工夫した点",
     "コードの行数だけ",
     "何も載せない"
    ],
    "answerIndex": 0
   }
  }
 ],
 "py": [
  {
   "id": "py-1",
   "num": 1,
   "chapter": "章1 Pythonの基礎",
   "title": "printで表示",
   "guide": "ナビだよ。Pythonは、書いた命令を上から順に実行してくれるよ。画面に文字や数字を出す命令が print() だね。まずは実行して、表示のされ方を確かめよう。",
   "mission": "ミッション：3行目を print(\"プログラミング、はじめよう\") に書き換えて、自分の言葉を表示しよう",
   "chips": [
    "print",
    "文字列",
    "実行"
   ],
   "file": "main.py",
   "code": "print(\"こんにちは\")\nprint(2026)\nprint(\"ここを書き換えてね\")",
   "check": "print\\(\\s*[\"\\']プログラミング、はじめよう[\"\\']\\s*\\)",
   "hint": "ヒント：文字は \" \" で囲むのが約束。囲み忘れるとエラーになるよ。",
   "steps": [
    "そのまま実行して、3行表示されることを確認する",
    "3行目の文字をミッションの文に書き換える",
    "もう一度実行して表示が変わったか見る"
   ],
   "quiz": {
    "q": "文字を表示するとき、printの中の文字はどう書く？",
    "options": [
     "\" \" で囲む",
     "そのまま書く",
     "# を付ける"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-2",
   "num": 2,
   "chapter": "章1 Pythonの基礎",
   "title": "変数を使う",
   "guide": "ナビだよ。変数は、数字や文字を入れておく名前付きの箱だよ。name = \"あおい\" と書くと、name と書くたびに中身を取り出せるんだ。箱の中身を変えると、表示も変わるよ。",
   "mission": "ミッション：age の値を 15 に書き換えて、表示される年齢を変えよう",
   "chips": [
    "変数",
    "代入",
    "= の意味"
   ],
   "file": "main.py",
   "code": "name = \"あおい\"\nage = 14\nprint(name, \"さんは\", age, \"歳です\")",
   "check": "age\\s*=\\s*15\\b",
   "hint": "ヒント：= は「等しい」ではなく「右の値を左の箱に入れる」という意味だよ。",
   "steps": [
    "実行して表示を確認する",
    "age = 14 の 14 を 15 に変える",
    "実行して表示が変わるか確かめる"
   ],
   "quiz": {
    "q": "age = 15 の = の意味は？",
    "options": [
     "ageと15が等しいか調べる",
     "15をageという箱に入れる",
     "ageを消す"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-3",
   "num": 3,
   "chapter": "章1 Pythonの基礎",
   "title": "入力を受け取る",
   "guide": "ナビだよ。本当のプログラムでは input() でキーボードから入力を受け取るよ。でもこの画面では入力ができないから、変数に「入力されたつもりの値」を入れて練習しよう。考え方は同じだよ。",
   "mission": "ミッション：favorite の値を \"サッカー\" に書き換えて、好きなものを変えよう",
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
     "画面に表示する",
     "キーボードから入力を受け取る",
     "計算する"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-4",
   "num": 4,
   "chapter": "章1 Pythonの基礎",
   "title": "条件で分ける",
   "guide": "ナビだよ。if を使うと「もし〜なら」と条件で動きを分けられるよ。score が60以上なら合格、そうでなければもう少し、という分け方だね。条件の書き方に注目して実行しよう。",
   "mission": "ミッション：score を 45 に書き換えて、「もう少し！」と表示されるようにしよう",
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
     "scoreが60と等しいだけ",
     "scoreが60以上"
    ],
    "answerIndex": 2
   }
  },
  {
   "id": "py-5",
   "num": 5,
   "chapter": "章1 Pythonの基礎",
   "title": "繰り返す",
   "guide": "ナビだよ。同じことを何回もやるなら for の繰り返しだね。range(5) は 0,1,2,3,4 の5回分を表すよ。i の値が1回ごとに変わるのを見てみよう。",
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
     "0,1,2",
     "3,2,1"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-6",
   "num": 6,
   "chapter": "章1 Pythonの基礎",
   "title": "数当てゲーム",
   "guide": "ナビだよ。章1のまとめに数当てゲームを作ろう。当たりの数字と予想を比べて、大きいか小さいかヒントを出す仕組みだよ。条件分岐が3つに分かれているところがポイントだね。",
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
     "=",
     "==",
     "=>"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-7",
   "num": 7,
   "chapter": "章2 データの扱い",
   "title": "リスト",
   "guide": "ナビだよ。リストは、たくさんの値を1つの箱に順番に入れておける仕組みだよ。fruits[0] のように番号で取り出せるけど、番号は0から始まるのが約束だね。",
   "mission": "ミッション：print(fruits[1]) の行の下に print(fruits[2]) を追加して、3つ目の果物も表示しよう",
   "chips": [
    "リスト",
    "インデックス",
    "0から数える"
   ],
   "file": "main.py",
   "code": "fruits = [\"りんご\", \"みかん\", \"ぶどう\"]\nprint(fruits[0])\nprint(fruits[1])",
   "check": "print\\(\\s*fruits\\[\\s*2\\s*\\]\\s*\\)",
   "hint": "ヒント：3つ目は番号2。0,1,2 と数えるから、最後は「個数−1」になるよ。",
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
   }
  },
  {
   "id": "py-8",
   "num": 8,
   "chapter": "章2 データの扱い",
   "title": "辞書",
   "guide": "ナビだよ。辞書は「名前」と「値」をセットで覚える仕組みだよ。student[\"名前\"] のように、言葉を鍵にして値を取り出せるんだ。名簿や設定の管理によく使うよ。",
   "mission": "ミッション：student に \"部活\": \"吹奏楽\" を追加して、print(student[\"部活\"]) で表示しよう",
   "chips": [
    "辞書",
    "キー",
    "値"
   ],
   "file": "main.py",
   "code": "student = {\"名前\": \"あおい\", \"学年\": 2}\nprint(student[\"名前\"])\nprint(student[\"学年\"], \"年生\")",
   "check": "[\"\\']部活[\"\\']\\s*:\\s*[\"\\']吹奏楽[\"\\']",
   "hint": "ヒント：辞書の中は「キー: 値」をカンマで区切るよ。追加したら表示の行も足そう。",
   "steps": [
    "実行して名前と学年が表示されるのを確認する",
    "辞書に 部活 のセットを追加する",
    "print で部活も表示する"
   ],
   "quiz": {
    "q": "辞書から値を取り出すとき使うのは？",
    "options": [
     "番号",
     "キー（名前）",
     "順番"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-9",
   "num": 9,
   "chapter": "章2 データの扱い",
   "title": "関数にまとめる",
   "guide": "ナビだよ。関数は、よく使う処理に名前を付けてまとめる仕組みだよ。def で作って、名前を呼ぶだけで何回でも使えるんだ。あいさつ関数を呼び分けてみよう。",
   "mission": "ミッション：greet(\"そら\") の行の下に greet(\"はる\") を追加して、3人目にもあいさつしよう",
   "chips": [
    "def",
    "関数",
    "呼び出し"
   ],
   "file": "main.py",
   "code": "def greet(name):\n    print(\"こんにちは、\", name, \"さん\")\n\ngreet(\"あおい\")\ngreet(\"そら\")",
   "check": "greet\\(\\s*[\"\\']はる[\"\\']\\s*\\)",
   "hint": "ヒント：関数の中身は書き換えなくてOK。呼ぶ行を1行足すだけだよ。",
   "steps": [
    "実行して2人へのあいさつを確認する",
    "greet(\"はる\") を追加する",
    "3人分表示されるか確かめる"
   ],
   "quiz": {
    "q": "関数を作るキーワードは？",
    "options": [
     "func",
     "def",
     "make"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-10",
   "num": 10,
   "chapter": "章2 データの扱い",
   "title": "文字列の操作",
   "guide": "ナビだよ。文字の並び（文字列）は、長さを数えたり、一部を取り出したり、くっつけたりできるよ。len() は文字数を教えてくれる命令だね。",
   "mission": "ミッション：word を \"プログラミング\" に書き換えて、文字数が変わるのを確認しよう",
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
   }
  },
  {
   "id": "py-11",
   "num": 11,
   "chapter": "章2 データの扱い",
   "title": "データの集計",
   "guide": "ナビだよ。たくさんの数字を合計するときは、繰り返しで1つずつ足していくのが基本だよ。total という箱に少しずつためていくイメージだね。",
   "mission": "ミッション：scores に 95 を追加して、合計が変わるのを確認しよう",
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
     "0",
     "空っぽでよい"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-12",
   "num": 12,
   "chapter": "章2 データの扱い",
   "title": "成績集計",
   "guide": "ナビだよ。章2のまとめだよ。辞書のリストを使えば、名前と点数をセットで何人分も管理できるんだ。繰り返しで全員分を表示してみよう。",
   "mission": "ミッション：students に {\"名前\": \"はる\", \"点数\": 88} を追加して、3人分表示しよう",
   "chips": [
    "辞書のリスト",
    "集計",
    "繰り返し"
   ],
   "file": "main.py",
   "code": "students = [\n    {\"名前\": \"あおい\", \"点数\": 92},\n    {\"名前\": \"そら\", \"点数\": 75},\n]\nfor st in students:\n    print(st[\"名前\"], \"さん:\", st[\"点数\"], \"点\")",
   "check": "[\"\\']はる[\"\\']\\s*,\\s*[\"\\']点数[\"\\']\\s*:\\s*88",
   "hint": "ヒント：2人目の行の終わりのカンマを忘れずに、同じ形で3人目を足そう。",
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
   }
  },
  {
   "id": "py-13",
   "num": 13,
   "chapter": "章3 アルゴリズム",
   "title": "最大・最小を探す",
   "guide": "ナビだよ。たくさんの数字から一番大きいものを探すには、1つずつ比べて「今のチャンピオン」を更新していくよ。これがアルゴリズムの考え方の基本だね。",
   "mission": "ミッション：print(\"最小は\", min(scores)) の行を追加して、最小値も表示しよう",
   "chips": [
    "最大値",
    "比較",
    "max/min"
   ],
   "file": "main.py",
   "code": "scores = [72, 95, 68, 88, 91]\nbest = scores[0]\nfor s in scores:\n    if s > best:\n        best = s\nprint(\"最大は\", best, \"点です\")",
   "check": "print\\([^)]*min\\(\\s*scores\\s*\\)",
   "hint": "ヒント：Pythonには min() という便利な命令があるよ。max() と対になっているんだ。",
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
   }
  },
  {
   "id": "py-14",
   "num": 14,
   "chapter": "章3 アルゴリズム",
   "title": "線形探索",
   "guide": "ナビだよ。探し物は、端から1つずつ順番に確かめるのが線形探索だよ。見つかったら break で繰り返しを止めるのがポイントだね。",
   "mission": "ミッション：target を \"ぶどう\" に書き換えて、見つかる位置が変わるのを確認しよう",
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
     "繰り返しを止める",
     "1回飛ばす"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-15",
   "num": 15,
   "chapter": "章3 アルゴリズム",
   "title": "並べ替え",
   "guide": "ナビだよ。数字を小さい順に並べ替えるのがソートだよ。Pythonの sorted() を使えば一発だけど、元のリストは変わらないことに注意してね。",
   "mission": "ミッション：print(sorted(scores, reverse=True)) を追加して、大きい順にも表示しよう",
   "chips": [
    "ソート",
    "sorted",
    "順序"
   ],
   "file": "main.py",
   "code": "scores = [72, 95, 68, 88, 91]\nprint(\"小さい順:\", sorted(scores))\nprint(\"元のまま:\", scores)",
   "check": "sorted\\(\\s*scores\\s*,\\s*reverse\\s*=\\s*True\\s*\\)",
   "hint": "ヒント：reverse=True を付けると逆向きになるよ。True の T は大文字だね。",
   "steps": [
    "実行して小さい順を確認する",
    "reverse=True の行を追加する",
    "大きい順に並ぶか確かめる"
   ],
   "quiz": {
    "q": "sorted() は元のリストをどうする？",
    "options": [
     "書き換える",
     "変えずに新しいリストを返す",
     "消す"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-16",
   "num": 16,
   "chapter": "章3 アルゴリズム",
   "title": "二分探索",
   "guide": "ナビだよ。並んでいるデータなら、真ん中を見て半分ずつ絞る二分探索が速いよ。辞書を引くときの探し方と同じ考え方だね。何回で見つかるか数えてみよう。",
   "mission": "ミッション：target を 88 に書き換えて、少ない回数で見つかるのを確認しよう",
   "chips": [
    "二分探索",
    "半分ずつ",
    "効率"
   ],
   "file": "main.py",
   "code": "data = [12, 25, 37, 48, 59, 63, 77, 88, 94]\ntarget = 37\nlow, high = 0, len(data) - 1\ncount = 0\nwhile low <= high:\n    count = count + 1\n    mid = (low + high) // 2\n    if data[mid] == target:\n        print(target, \"を\", count, \"回で見つけました\")\n        break\n    elif data[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1",
   "check": "target\\s*=\\s*88\\b",
   "hint": "ヒント：// は割り算の商だけを取り出す記号。真ん中の番号を求めるのに使うよ。",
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
   }
  },
  {
   "id": "py-17",
   "num": 17,
   "chapter": "章3 アルゴリズム",
   "title": "再帰の入口",
   "guide": "ナビだよ。再帰は、関数が自分自身を呼ぶ仕組みだよ。階乗（5! = 5×4×3×2×1）は、fact(5) = 5 × fact(4) と小さく分けていけるんだ。止まる条件を忘れると無限に続くから注意だね。",
   "mission": "ミッション：print(fact(5)) を print(fact(6)) に書き換えて、720と表示させよう",
   "chips": [
    "再帰",
    "階乗",
    "止まる条件"
   ],
   "file": "main.py",
   "code": "def fact(n):\n    if n == 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(5))",
   "check": "print\\(\\s*fact\\(\\s*6\\s*\\)\\s*\\)",
   "hint": "ヒント：fact(6) は 6×5×4×3×2×1。答えが720になるはずだよ。",
   "steps": [
    "実行して120を確認する",
    "fact(6) に書き換える",
    "720と出るか確かめる"
   ],
   "quiz": {
    "q": "再帰で必ず必要なのは？",
    "options": [
     "print",
     "止まる条件",
     "リスト"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-18",
   "num": 18,
   "chapter": "章3 アルゴリズム",
   "title": "迷路を解く",
   "guide": "ナビだよ。章3のまとめに、迷路を進むプログラムを見てみよう。壁（#）を避けて進む道を探すのは、探索の応用だよ。まずは地図を表示して、スタートとゴールを確かめよう。",
   "mission": "ミッション：maze の2行目を \"#.###\" から \"#...#\" に書き換えて、通れる道を増やそう",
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
     "通路",
     "壁",
     "ゴール"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-19",
   "num": 19,
   "chapter": "章4 データ分析",
   "title": "平均を求める",
   "guide": "ナビだよ。データ分析の第一歩は平均だよ。合計を個数で割るだけだけど、len() で個数を数えるのがポイントだね。テストの平均を出してみよう。",
   "mission": "ミッション：scores に 60 を追加して、平均が下がるのを確認しよう",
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
   }
  },
  {
   "id": "py-20",
   "num": 20,
   "chapter": "章4 データ分析",
   "title": "中央値",
   "guide": "ナビだよ。中央値は、並べ替えたとき真ん中に来る値だよ。極端に大きい値があると平均は引っ張られるけど、中央値は影響を受けにくいんだ。",
   "mission": "ミッション：data を [10, 20, 30, 40, 1000] に書き換えて、平均と中央値の違いを見よう",
   "chips": [
    "中央値",
    "並べ替え",
    "代表値"
   ],
   "file": "main.py",
   "code": "data = [10, 20, 30, 40, 50]\nsorted_data = sorted(data)\nmedian = sorted_data[len(data) // 2]\nprint(\"中央値は\", median)\nprint(\"平均は\", sum(data) / len(data))",
   "check": "data\\s*=\\s*\\[\\s*10\\s*,\\s*20\\s*,\\s*30\\s*,\\s*40\\s*,\\s*1000\\s*\\]",
   "hint": "ヒント：1000という極端な値で、平均だけが大きく跳ね上がるはずだよ。",
   "steps": [
    "実行して中央値30・平均30を確認する",
    "最後の値を1000に変える",
    "平均だけ大きくなるか確かめる"
   ],
   "quiz": {
    "q": "極端な値の影響を受けにくいのは？",
    "options": [
     "平均",
     "中央値",
     "合計"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-21",
   "num": 21,
   "chapter": "章4 データ分析",
   "title": "割合を計算",
   "guide": "ナビだよ。割合は「部分 ÷ 全体 × 100」でパーセントになるよ。アンケート結果を割合で表すと、人数が違っても比べやすくなるんだ。",
   "mission": "ミッション：yes を 18 に書き換えて、賛成の割合を60%にしよう",
   "chips": [
    "割合",
    "パーセント",
    "割り算"
   ],
   "file": "main.py",
   "code": "total = 30\nyes = 12\nrate = yes / total * 100\nprint(\"賛成は\", rate, \"%です\")",
   "check": "yes\\s*=\\s*18\\b",
   "hint": "ヒント：18 ÷ 30 = 0.6。100をかけると60%になるよ。",
   "steps": [
    "実行して40%を確認する",
    "yes を 18 に変える",
    "60%と出るか確かめる"
   ],
   "quiz": {
    "q": "割合（%）の計算式は？",
    "options": [
     "部分×全体",
     "部分÷全体×100",
     "全体÷部分"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-22",
   "num": 22,
   "chapter": "章4 データ分析",
   "title": "ばらつきを見る",
   "guide": "ナビだよ。平均が同じでも、点数の散らばり方は違うことがあるよ。最大と最小の差（範囲）を見ると、ばらつきの大きさが分かるんだ。",
   "mission": "ミッション：print(\"範囲は\", max(scores) - min(scores)) を追加して、ばらつきを表示しよう",
   "chips": [
    "範囲",
    "最大−最小",
    "ばらつき"
   ],
   "file": "main.py",
   "code": "scores = [55, 70, 82, 90, 98]\nprint(\"最大は\", max(scores))\nprint(\"最小は\", min(scores))",
   "check": "max\\(\\s*scores\\s*\\)\\s*-\\s*min\\(\\s*scores\\s*\\)",
   "hint": "ヒント：98 − 55 = 43。範囲が大きいほど、点数が散らばっているということだよ。",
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
   }
  },
  {
   "id": "py-23",
   "num": 23,
   "chapter": "章4 データ分析",
   "title": "集計して表示",
   "guide": "ナビだよ。アンケートの答えを数えるときは、辞書に「答え: 個数」をためていくよ。初めて出た答えは0から数え始めるのがコツだね。",
   "mission": "ミッション：answers に \"サッカー\" を2つ追加して、サッカーが3票になるのを確認しよう",
   "chips": [
    "集計",
    "辞書",
    "カウント"
   ],
   "file": "main.py",
   "code": "answers = [\"サッカー\", \"音楽\", \"読書\", \"音楽\", \"ゲーム\", \"音楽\"]\ncounts = {}\nfor a in answers:\n    counts[a] = counts.get(a, 0) + 1\nfor name, n in counts.items():\n    print(name, \":\", n, \"票\")",
   "check": "answers\\s*=\\s*\\[[^\\]]*サッカー[^\\]]*サッカー[^\\]]*サッカー[^\\]]*\\]",
   "hint": "ヒント：counts.get(a, 0) は「まだ無ければ0」という意味。集計の定番テクニックだよ。",
   "steps": [
    "実行して音楽3票を確認する",
    "サッカーを2つ追加する",
    "サッカーも3票になるか確かめる"
   ],
   "quiz": {
    "q": "集計で個数をためるのに便利なのは？",
    "options": [
     "辞書",
     "print",
     "range"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-24",
   "num": 24,
   "chapter": "章4 データ分析",
   "title": "分析レポート",
   "guide": "ナビだよ。章4のまとめに、平均・最大・最小をまとめたレポートを作ろう。数字を並べるだけでなく、言葉で説明を添えると伝わりやすくなるよ。",
   "mission": "ミッション：print(\"人数は\", len(scores), \"人です\") を追加して、人数もレポートに入れよう",
   "chips": [
    "レポート",
    "まとめ",
    "表示の工夫"
   ],
   "file": "main.py",
   "code": "scores = [80, 90, 70, 100, 85, 65]\nprint(\"=== テスト分析レポート ===\")\nprint(\"平均は\", sum(scores) / len(scores), \"点\")\nprint(\"最高は\", max(scores), \"点、最低は\", min(scores), \"点\")",
   "check": "print\\([^)]*len\\(\\s*scores\\s*\\)",
   "hint": "ヒント：len(scores) で人数が分かるよ。レポートの行を1行足すだけだね。",
   "steps": [
    "実行してレポートを確認する",
    "人数の行を追加する",
    "6人と表示されるか確かめる"
   ],
   "quiz": {
    "q": "レポートで大切なのは？",
    "options": [
     "数字だけ並べる",
     "数字と言葉の説明を添える",
     "長く書く"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-25",
   "num": 25,
   "chapter": "章5 作品づくり",
   "title": "クイズ作り",
   "guide": "ナビだよ。作品づくりの章だよ。まずはクイズを作ろう。問題と答えを辞書で持ち、予想と比べて正解を判定する仕組みだね。",
   "mission": "ミッション：guess を \"富士山\" に書き換えて、「正解！」と表示させよう",
   "chips": [
    "クイズ",
    "判定",
    "作品"
   ],
   "file": "main.py",
   "code": "quiz = {\"問題\": \"日本で一番高い山は？\", \"答え\": \"富士山\"}\nguess = \"北岳\"\nprint(quiz[\"問題\"])\nif guess == quiz[\"答え\"]:\n    print(\"正解！\")\nelse:\n    print(\"残念、答えは\", quiz[\"答え\"], \"でした\")",
   "check": "guess\\s*=\\s*[\"\\']富士山[\"\\']",
   "hint": "ヒント：guess の中身が答えとぴったり同じ文字になると正解になるよ。",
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
   }
  },
  {
   "id": "py-26",
   "num": 26,
   "chapter": "章5 作品づくり",
   "title": "パスワード生成",
   "guide": "ナビだよ。random を使うと、コンピュータにランダムな選択をさせられるよ。文字の集まりから1文字ずつ選んで、パスワードを作ってみよう。",
   "mission": "ミッション：length を 12 に書き換えて、12文字のパスワードを作ろう",
   "chips": [
    "random",
    "生成",
    "文字列"
   ],
   "file": "main.py",
   "code": "import random\nletters = \"abcdefghjkmnpqrstuvwxyz23456789\"\nlength = 8\npassword = \"\"\nfor i in range(length):\n    password = password + random.choice(letters)\nprint(\"パスワード:\", password)",
   "check": "length\\s*=\\s*12\\b",
   "hint": "ヒント：実行するたびに違うパスワードになるよ。長くするほど当てにくくなるんだ。",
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
     "中から1つランダムに選ぶ",
     "数える"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-27",
   "num": 27,
   "chapter": "章5 作品づくり",
   "title": "暗号を作る",
   "guide": "ナビだよ。文字を数に変えてずらすと、簡単な暗号が作れるよ。ord() は文字を数に、chr() は数を文字に戻す命令だね。3文字ずらす古典的な暗号を試そう。",
   "mission": "ミッション：shift を 5 に書き換えて、暗号の文字が変わるのを確認しよう",
   "chips": [
    "暗号",
    "ord/chr",
    "文字コード"
   ],
   "file": "main.py",
   "code": "message = \"HELLO\"\nshift = 3\nresult = \"\"\nfor ch in message:\n    result = result + chr(ord(ch) + shift)\nprint(message, \"→\", result)",
   "check": "shift\\s*=\\s*5\\b",
   "hint": "ヒント：ずらす数を変えると暗号も変わるよ。戻すときは同じ数だけ引けばいいんだ。",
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
   }
  },
  {
   "id": "py-28",
   "num": 28,
   "chapter": "章5 作品づくり",
   "title": "チャットボット風",
   "guide": "ナビだよ。キーワードに反応して返事をする、チャットボット風の作品だよ。if と elif で言葉ごとに返事を分けているんだ。返事のパターンを増やしてみよう。",
   "mission": "ミッション：「疲れた」という言葉への返事を elif で追加しよう（print(\"ゆっくり休んでね\") を含めること）",
   "chips": [
    "チャットボット",
    "elif",
    "分岐"
   ],
   "file": "main.py",
   "code": "word = \"こんにちは\"\nif word == \"こんにちは\":\n    print(\"こんにちは！元気？\")\nelif word == \"ありがとう\":\n    print(\"どういたしまして\")\nelse:\n    print(\"なるほど、それで？\")",
   "check": "elif\\s+word\\s*==\\s*[\"\\']疲れた[\"\\']",
   "hint": "ヒント：elif の行を else の前に足そう。word を「疲れた」に変えると返事を確かめられるよ。",
   "steps": [
    "実行してあいさつの返事を確認する",
    "疲れた への elif を追加する",
    "word を 疲れた に変えて返事を見る"
   ],
   "quiz": {
    "q": "条件を3つ以上に分けるとき使うのは？",
    "options": [
     "elif",
     "break",
     "def"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-29",
   "num": 29,
   "chapter": "章5 作品づくり",
   "title": "データ作品",
   "guide": "ナビだよ。数字のデータを棒グラフ風に表示する作品だよ。\"*\" を個数分くり返すと、長さで量が伝わるんだ。見せ方の工夫もプログラミングの大事な部分だね。",
   "mission": "ミッション：data の「金」を 12 に書き換えて、一番長い棒にしよう",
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
     "****",
     "*4",
     "エラー"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-30",
   "num": 30,
   "chapter": "章5 作品づくり",
   "title": "作品発表",
   "guide": "ナビだよ。章5の締めくくりは作品発表だよ。作った作品のタイトルと工夫した点を、プログラムで紹介文として表示してみよう。伝える力も作品の一部だね。",
   "mission": "ミッション：title を自分の作品名（例: \"数当てゲーム2\"）に書き換え、point も自分の工夫に書き換えよう",
   "chips": [
    "発表",
    "紹介文",
    "まとめ"
   ],
   "file": "main.py",
   "code": "title = \"わたしの作品\"\npoint = \"ヒントの出し方を工夫しました\"\nprint(\"作品名:\", title)\nprint(\"工夫した点:\", point)\nprint(\"ぜひ遊んでみてください！\")",
   "check": "title\\s*=\\s*[\"\\'](?!わたしの作品[\"\\'])[^\"\\']+[\"\\']",
   "hint": "ヒント：title と point の文字を自分の言葉に変えるだけ。発表の練習にもなるよ。",
   "steps": [
    "実行して紹介文を確認する",
    "title と point を書き換える",
    "自分の紹介文になっているか確かめる"
   ],
   "quiz": {
    "q": "作品発表で大切なのは？",
    "options": [
     "コードを全部読む",
     "工夫した点を言葉で伝える",
     "長く話す"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-31",
   "num": 31,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "条件で絞り込む",
   "guide": "ナビだよ。データの中から条件に合うものだけを取り出すのが「絞り込み」だよ。80点以上の人だけを集めるように、if とリストを組み合わせるんだ。",
   "mission": "ミッション：条件を s >= 90 に書き換えて、90点以上だけが残るようにしよう",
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
     "リストに追加する",
     "リストから消す",
     "並べ替える"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-32",
   "num": 32,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "合計と平均の応用",
   "guide": "ナビだよ。sum() を使うと合計が一発で出るよ。でも仕組みを知っているからこそ便利さが分かるんだ。平均と一緒に、合計も表示してみよう。",
   "mission": "ミッション：print(\"合計は\", sum(scores), \"点です\") を追加しよう",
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
     "6",
     "エラー"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-33",
   "num": 33,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "一番多い答えを探す",
   "guide": "ナビだよ。集計した結果から一番多いものを探すのは、集計と最大値探しの組み合わせだよ。アンケートの「人気No.1」を決めてみよう。",
   "mission": "ミッション：answers に \"読書\" を3つ追加して、読書が一番多くなるようにしよう",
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
   }
  },
  {
   "id": "py-34",
   "num": 34,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "サイコロのシミュレーション",
   "guide": "ナビだよ。シミュレーションは、現実の出来事をコンピュータの中で何回も試すことだよ。サイコロを100回振って、1の目が何回出るか数えてみよう。",
   "mission": "ミッション：range(100) を range(1000) に書き換えて、回数を増やすと割合がどうなるか見よう",
   "chips": [
    "シミュレーション",
    "random",
    "確率"
   ],
   "file": "main.py",
   "code": "import random\nrandom.seed(1)\ncount = 0\nfor i in range(100):\n    dice = random.randint(1, 6)\n    if dice == 1:\n        count = count + 1\nprint(\"1の目は\", count, \"回出ました\")",
   "check": "range\\(\\s*1000\\s*\\)",
   "hint": "ヒント：1000回だと、1の目はだいたい6分の1（約167回）に近づくはずだよ。",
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
   }
  },
  {
   "id": "py-35",
   "num": 35,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "貯金シミュレーション",
   "guide": "ナビだよ。毎月少しずつ貯めると何か月で目標に届くか、繰り返しで計算できるよ。while は「条件が成り立つ間ずっと繰り返す」命令だね。",
   "mission": "ミッション：goal を 50000 に書き換えて、かかる月数が増えるのを確認しよう",
   "chips": [
    "while",
    "シミュレーション",
    "目標"
   ],
   "file": "main.py",
   "code": "money = 0\ngoal = 30000\nmonths = 0\nwhile money < goal:\n    money = money + 5000\n    months = months + 1\nprint(months, \"か月で\", money, \"円たまります\")",
   "check": "goal\\s*=\\s*50000\\b",
   "hint": "ヒント：月5000円なら、50000円には10か月かかるはず。while の条件に注目だね。",
   "steps": [
    "実行して6か月を確認する",
    "goal を 50000 に変える",
    "10か月になるか確かめる"
   ],
   "quiz": {
    "q": "while の繰り返しが止まるのは？",
    "options": [
     "10回たったら",
     "条件が成り立たなくなったら",
     "止まらない"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-36",
   "num": 36,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "文字列を分ける",
   "guide": "ナビだよ。split() を使うと、文字を区切りで分けてリストにできるよ。CSVのようなデータを読むときの基本テクニックだね。",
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
     "abc",
     "[\"a\", \"b\", \"c\"]",
     "エラー"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-37",
   "num": 37,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "重複を取り除く",
   "guide": "ナビだよ。同じものが何個も入っているデータから、種類だけを取り出すには set（集合）が便利だよ。重複が自動で消える仕組みを見てみよう。",
   "mission": "ミッション：colors に \"緑\" を追加して、種類が4つになるのを確認しよう",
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
   }
  },
  {
   "id": "py-38",
   "num": 38,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "対応表を作る",
   "guide": "ナビだよ。2つのリストを zip で組み合わせると、名前と点数の対応表が作れるよ。名簿と成績のように、ペアのデータを扱うときに便利だね。",
   "mission": "ミッション：names に \"はる\"、scores に 88 を追加して、3人分表示しよう",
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
     "2つのリストをペアにする",
     "並べ替える"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-39",
   "num": 39,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "条件を重ねる",
   "guide": "ナビだよ。and を使うと「AかつB」、or を使うと「AまたはB」という条件が作れるよ。80点以上で出席も良い人、のように条件を重ねてみよう。",
   "mission": "ミッション：score を 85 に書き換えて、「優秀です」と表示させよう",
   "chips": [
    "and/or",
    "複合条件",
    "論理"
   ],
   "file": "main.py",
   "code": "score = 75\nattendance = 95\nif score >= 80 and attendance >= 90:\n    print(\"優秀です\")\nelif score >= 80 or attendance >= 90:\n    print(\"あと少しで優秀です\")\nelse:\n    print(\"がんばろう\")",
   "check": "score\\s*=\\s*85\\b",
   "hint": "ヒント：and は両方成り立つときだけ。85点と出席95%なら両方クリアだね。",
   "steps": [
    "実行して「あと少し」を確認する",
    "score を 85 に変える",
    "優秀と出るか確かめる"
   ],
   "quiz": {
    "q": "and の条件が成り立つのは？",
    "options": [
     "片方だけ成り立つとき",
     "両方成り立つとき",
     "どちらも成り立たないとき"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-40",
   "num": 40,
   "chapter": "章6 応用アルゴリズム・データ処理",
   "title": "データ処理のまとめ",
   "guide": "ナビだよ。章6のまとめだよ。絞り込み・集計・平均を組み合わせて、クラスの成績を分析しよう。これまで覚えた道具を総動員だね。",
   "mission": "ミッション：print(\"90点以上は\", len([s for s in scores if s >= 90]), \"人です\") を追加しよう",
   "chips": [
    "総まとめ",
    "分析",
    "組み合わせ"
   ],
   "file": "main.py",
   "code": "scores = [72, 95, 68, 88, 91, 60, 84, 77]\nprint(\"人数は\", len(scores), \"人\")\nprint(\"平均は\", sum(scores) / len(scores), \"点\")\nprint(\"最高は\", max(scores), \"点、最低は\", min(scores), \"点\")",
   "check": "len\\(\\s*\\[\\s*s\\s+for\\s+s\\s+in\\s+scores\\s+if\\s+s\\s*>=\\s*90\\s*\\]\\s*\\)",
   "hint": "ヒント：[s for s in scores if ...] は絞り込みを1行で書く書き方。len で人数になるよ。",
   "steps": [
    "実行して分析結果を確認する",
    "90点以上の人数の行を追加する",
    "2人と出るか確かめる"
   ],
   "quiz": {
    "q": "データ分析の基本の流れは？",
    "options": [
     "集める→集計する→読み取る",
     "表示するだけ",
     "並べ替えるだけ"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-41",
   "num": 41,
   "chapter": "章7 本格作品づくり",
   "title": "じゃんけんゲーム",
   "guide": "ナビだよ。本格作品の章だよ。じゃんけんは、自分の手と相手の手を比べて勝ち負けを決めるゲームだね。勝つ組み合わせを条件で表すのがポイントだよ。",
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
     "グー",
     "パー"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-42",
   "num": 42,
   "chapter": "章7 本格作品づくり",
   "title": "得点システム",
   "guide": "ナビだよ。ゲームには得点の仕組みが欠かせないね。正解で10点、ボーナスで追加点、という計算を関数にまとめると使いやすくなるよ。",
   "mission": "ミッション：bonus を True に書き換えて、ボーナス点が付くのを確認しよう",
   "chips": [
    "得点",
    "関数",
    "ボーナス"
   ],
   "file": "main.py",
   "code": "def calc_score(correct, bonus):\n    score = correct * 10\n    if bonus:\n        score = score + 30\n    return score\n\nprint(\"得点は\", calc_score(7, False), \"点です\")",
   "check": "calc_score\\(\\s*7\\s*,\\s*True\\s*\\)",
   "hint": "ヒント：False を True に変えるだけ。70点に30点が足されて100点になるはずだよ。",
   "steps": [
    "実行して70点を確認する",
    "False を True に変える",
    "100点になるか確かめる"
   ],
   "quiz": {
    "q": "True / False は何を表す？",
    "options": [
     "数字",
     "はい／いいえの真偽",
     "文字"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-43",
   "num": 43,
   "chapter": "章7 本格作品づくり",
   "title": "タイマーとカウントダウン",
   "guide": "ナビだよ。カウントダウンは、数字を減らしながら繰り返す仕組みだよ。range の使い方を工夫すると、逆向きにも数えられるんだ。",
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
   }
  },
  {
   "id": "py-44",
   "num": 44,
   "chapter": "章7 本格作品づくり",
   "title": "ランキング表示",
   "guide": "ナビだよ。得点を大きい順に並べて順位を付けるのがランキングだよ。sorted と enumerate を組み合わせると、順位付きで表示できるんだ。",
   "mission": "ミッション：scores に {\"名前\": \"はる\", \"点数\": 99} を追加して、1位を入れ替えよう",
   "chips": [
    "ランキング",
    "sorted応用",
    "順位"
   ],
   "file": "main.py",
   "code": "scores = [\n    {\"名前\": \"あおい\", \"点数\": 92},\n    {\"名前\": \"そら\", \"点数\": 75},\n    {\"名前\": \"うみ\", \"点数\": 88},\n]\nranking = sorted(scores, key=lambda s: s[\"点数\"], reverse=True)\nfor i, s in enumerate(ranking, 1):\n    print(i, \"位:\", s[\"名前\"], s[\"点数\"], \"点\")",
   "check": "[\"\\']はる[\"\\']\\s*,\\s*[\"\\']点数[\"\\']\\s*:\\s*99",
   "hint": "ヒント：key=lambda s: s[\"点数\"] は「点数で並べ替えて」という指定だよ。",
   "steps": [
    "実行して順位を確認する",
    "はるさん99点を追加する",
    "1位が入れ替わるか確かめる"
   ],
   "quiz": {
    "q": "ランキングで大きい順にする指定は？",
    "options": [
     "reverse=True",
     "small=True",
     "up=True"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-45",
   "num": 45,
   "chapter": "章7 本格作品づくり",
   "title": "クイズ大会",
   "guide": "ナビだよ。問題を何問も出して得点を競うクイズ大会を作ろう。問題のリストを繰り返し、答え合わせをして点数をためていく仕組みだね。",
   "mission": "ミッション：answers の2つ目を \"東京\" に書き換えて、全問正解にしよう",
   "chips": [
    "クイズ大会",
    "得点",
    "繰り返し"
   ],
   "file": "main.py",
   "code": "quizzes = [\n    {\"問題\": \"日本で一番高い山は？\", \"答え\": \"富士山\"},\n    {\"問題\": \"日本の首都は？\", \"答え\": \"東京\"},\n]\nanswers = [\"富士山\", \"大阪\"]\nscore = 0\nfor quiz, ans in zip(quizzes, answers):\n    if ans == quiz[\"答え\"]:\n        print(\"正解！\", quiz[\"問題\"])\n        score = score + 1\n    else:\n        print(\"残念…\", quiz[\"問題\"], \"答えは\", quiz[\"答え\"])\nprint(score, \"問正解でした\")",
   "check": "answers\\s*=\\s*\\[\\s*[\"\\']富士山[\"\\']\\s*,\\s*[\"\\']東京[\"\\']\\s*\\]",
   "hint": "ヒント：answers の2つ目が2問目の答えと合えば全問正解だよ。",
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
   }
  },
  {
   "id": "py-46",
   "num": 46,
   "chapter": "章7 本格作品づくり",
   "title": "おみくじ",
   "guide": "ナビだよ。おみくじは、結果のリストからランダムに1つ選ぶ作品だよ。random.choice の使いどころだね。大吉が出るまで何回か実行してみよう。",
   "mission": "ミッション：results に \"特大吉\" を追加して、レアな結果を増やそう",
   "chips": [
    "おみくじ",
    "random",
    "作品"
   ],
   "file": "main.py",
   "code": "import random\nresults = [\"大吉\", \"中吉\", \"小吉\", \"吉\", \"末吉\"]\nprint(\"今日の運勢は…\", random.choice(results), \"です\")",
   "check": "results\\s*=\\s*\\[[^\\]]*特大吉[^\\]]*\\]",
   "hint": "ヒント：リストに足すだけで候補が増えるよ。出る確率は6分の1になるね。",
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
   }
  },
  {
   "id": "py-47",
   "num": 47,
   "chapter": "章7 本格作品づくり",
   "title": "文字アート",
   "guide": "ナビだよ。文字を並べて絵を描く文字アートだよ。繰り返しで星の数を増やしていくと、三角形のような模様が作れるんだ。",
   "mission": "ミッション：range(1, 6) を range(1, 11) に書き換えて、大きな三角形にしよう",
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
     "***",
     "*3",
     "エラー"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-48",
   "num": 48,
   "chapter": "章7 本格作品づくり",
   "title": "データ作品の仕上げ",
   "guide": "ナビだよ。データ作品は、数字を見やすく伝える工夫が大事だよ。棒グラフにタイトルと単位を付けると、ぐっと伝わりやすくなるね。",
   "mission": "ミッション：print(\"=== 1週間の読書時間（分）===\") を最初に追加して、タイトルを付けよう",
   "chips": [
    "データ作品",
    "グラフ",
    "仕上げ"
   ],
   "file": "main.py",
   "code": "data = {\"月\": 20, \"火\": 35, \"水\": 15, \"木\": 40, \"金\": 30}\nfor day, minutes in data.items():\n    print(day, \"#\" * (minutes // 5), minutes, \"分\")",
   "check": "print\\(\\s*[\"\\']=== 1週間の読書時間（分）===[\"\\']\\s*\\)",
   "hint": "ヒント：タイトルは一番最初に表示しよう。# の数は「分 ÷ 5」で決まっているよ。",
   "steps": [
    "実行してグラフを確認する",
    "タイトルの行を先頭に追加する",
    "見やすくなったか確かめる"
   ],
   "quiz": {
    "q": "グラフにタイトルを付ける理由は？",
    "options": [
     "長くするため",
     "何のデータか伝えるため",
     "飾りのため"
    ],
    "answerIndex": 1
   }
  },
  {
   "id": "py-49",
   "num": 49,
   "chapter": "章7 本格作品づくり",
   "title": "発表準備",
   "guide": "ナビだよ。発表の準備もプログラムで手伝えるよ。発表の流れをリストにして、時間配分と一緒に表示してみよう。計画を立てる力も大事だね。",
   "mission": "ミッション：plan に {\"内容\": \"質問タイム\", \"分\": 2} を追加して、合計時間を7分にしよう",
   "chips": [
    "発表準備",
    "計画",
    "時間配分"
   ],
   "file": "main.py",
   "code": "plan = [\n    {\"内容\": \"作品の紹介\", \"分\": 1},\n    {\"内容\": \"実演\", \"分\": 3},\n    {\"内容\": \"工夫した点\", \"分\": 1},\n]\ntotal = 0\nfor p in plan:\n    print(p[\"内容\"], \":\", p[\"分\"], \"分\")\n    total = total + p[\"分\"]\nprint(\"合計\", total, \"分の発表です\")",
   "check": "[\"\\']質問タイム[\"\\']\\s*,\\s*[\"\\']分[\"\\']\\s*:\\s*2",
   "hint": "ヒント：plan に1つ足すと、表示も合計も自動で増えるよ。",
   "steps": [
    "実行して合計5分を確認する",
    "質問タイムを追加する",
    "合計7分になるか確かめる"
   ],
   "quiz": {
    "q": "発表計画をリストで持つ利点は？",
    "options": [
     "合計が自動で計算できる",
     "文字が大きくなる",
     "速く話せる"
    ],
    "answerIndex": 0
   }
  },
  {
   "id": "py-50",
   "num": 50,
   "chapter": "章7 本格作品づくり",
   "title": "卒業作品",
   "guide": "ナビだよ。Pythonコース最後のレッスンだよ。学んだことを組み合わせて、自分の作品の紹介ページを作ろう。ここから先は、君のアイデア次第だね。",
   "mission": "ミッション：skills に \"ゲーム作り\" を追加して、できることリストを増やそう",
   "chips": [
    "卒業作品",
    "まとめ",
    "次のステップ"
   ],
   "file": "main.py",
   "code": "name = \"わたし\"\nskills = [\"計算\", \"データ集計\", \"クイズ作り\"]\nprint(name, \"のPython作品集\")\nfor skill in skills:\n    print(\"-\", skill, \"ができるようになりました\")\nprint(\"次はもっと大きな作品に挑戦します！\")",
   "check": "skills\\s*=\\s*\\[[^\\]]*ゲーム作り[^\\]]*\\]",
   "hint": "ヒント：skills に足すだけで表示が増えるよ。自分の言葉に書き換えてもOKだね。",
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
     "作って試すを繰り返す",
     "見るだけ"
    ],
    "answerIndex": 1
   }
  }
 ]
};
