// 上から順に連続再生します。動画を足すときは素材も scripts/public-files.json に追加します。
window.manabiStoryLibrary = [
  {
    series: '時空猫アインシュタイン',
    title: '出会い',
    quote: '「ねえ、ずっとついてきてたの？」',
    duration: '0:30',
    src: 'assets/story/encounter.mp4',
    poster: 'assets/story/encounter.webp',
    scene: 'assets/story/encounter-dusk.webp',
    still: 'assets/story/encounter-glance.webp',
    summary: 'ハルとおじいさんが歩く少し離れたところに、黒猫がいた。次の旅にも、その次の旅にもついてくる。振り向いたハルが猫に尋ねる。「ねえ、ずっとついてきてたの？」'
  }
];

// ページを開くと、まず連作ショートの場面が記憶のように浮かんでは消えます。
// 前半はハルがおじいさんの日記を見つけ、まるロボを作るまで。後半はハルの問いが次の問いへ続いていく旅。
// 1場面に一行。image のない場面は文字だけ。node のある場面は星になり、前の星（from があればその星）と糸でつながる。map で星座が明るくなり、open の星（まだつながっていない問い）が点る。hold は1場面の長さ（ミリ秒）。一行の文は案で、持ち主の確認待ちです。
window.manabiStoryPrologue = {
  scenes: [
    {image: 'assets/story/memory/ep01a.webp', line: 'いつもの夜。\nハルは自分の部屋で、本を読んでいた。'},
    {image: 'assets/story/memory/ep01b.webp', line: '読み終えた本を、\n棚にもどそうとしたとき。'},
    {image: 'assets/story/memory/ep01c.webp', line: '指先がふれた一冊が、\nすっと床に落ちた。'},
    {image: 'assets/story/memory/ep01d.webp', line: 'それは、大好きだったおじいさんの日記。\nハルと過ごした日々が、綴られていた。'},
    {image: 'assets/story/memory/ep02a.webp', line: 'ページをめくるたび、\nあの日の声がよみがえる。'},
    {image: 'assets/story/memory/ep02b.webp', line: '星を見上げた夜も、\nおじいさんは答えの先に、問いをくれた。'},
    {image: 'assets/story/memory/ep02c.webp', line: 'もう一度、\nおじいさんと話したい。'},
    {image: 'assets/story/memory/ep03a.webp', line: 'ハルは、おじいさんの記録を\n集めはじめた。'},
    {image: 'assets/story/memory/ep03b.webp', line: '日記、手紙、写真。\n残された言葉を、ひとつずつ。'},
    {image: 'assets/story/memory/ep03c.webp', line: 'その記憶を、AIに学ばせていく。'},
    {image: 'assets/story/memory/ep03d.webp', line: 'けれど、画面の向こうに、\nおじいさんはいなかった。'},
    {image: 'assets/story/memory/ep04a.webp', line: '記憶には、\nそれを宿すからだがいる。'},
    {image: 'assets/story/memory/ep04b.webp', line: 'ハルは、おじいさんの器を\nつくりはじめた。'},
    {image: 'assets/story/memory/ep04c.webp', line: 'てのひらにのる、\nまるいロボット。'},
    {image: 'assets/story/memory/ep05.webp', line: '小さな灯りがともり、\nなつかしい声がした。'},
    {image: 'assets/story/memory/ep06.webp', line: 'その夜、まるロボのとなりで、\nハルは空を見上げた。'},
    {image: 'assets/story/memory/ep07a.webp', line: '「ねえ、おじいさん。なんでだろう？」\nふたりの対話が、また始まった。'},
    {image: 'assets/story/memory/ep07b.webp', line: 'おじいさんは、答えといっしょに、\nもうひとつ問いを返してくる。'},
    {image: 'assets/story/memory/ep09.webp', line: '空は、\nどうして青いんだろう。', hold: 4600, node: {x: 17, y: 60, word: '空の青'}},
    {image: 'assets/story/memory/ep16.webp', line: '青いなら、夕焼けは\nどうして赤いの？', hold: 4600, node: {x: 33, y: 80, word: '夕焼け'}},
    {image: 'assets/story/memory/ep08.webp', line: '日が沈むのは、空が動くから？\nそれとも、地球？', hold: 4600, node: {x: 43, y: 41, word: '地球の動き'}},
    {image: 'assets/story/memory/ep19.webp', line: '地球がまるいなら、\nその大きさも測れるの？', hold: 4600, node: {x: 69, y: 60, word: '地球の大きさ'}},
    {image: 'assets/story/memory/ep10.webp', line: '星の見え方で、\n海の上でも場所がわかるの？', hold: 4600, node: {x: 62, y: 15, word: '星の道しるべ', from: '地球の動き'}},
    {label: 'Manabi Map', line: '答えは、次の問いの入り口。\nあなたの「なんでだろう？」から、\n学びの地図は広がっていく。', hold: 9000, map: true, open: {x: 90, y: 38, word: 'あなたの問い', from: '地球の大きさ'}}
  ]
};
