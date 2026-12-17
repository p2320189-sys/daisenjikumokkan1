// ===== クイズの内容（問題を増やすときは { } を1つ足すだけ） =====
// q: 問題文 / opts: 選択肢（3つ） / ans: 正解の番号（0から数える） / why: 解説
// <ruby>漢字<rt>ふりがな</rt></ruby> でふりがなが付けられます
const QUIZ = [
  {
    q: '<ruby>題箋軸<rt>だいせんじく</rt></ruby>は、何に使われていたものでしょう？',
    opts: ['<ruby>荷物<rt>にもつ</rt></ruby>につけた<ruby>荷札<rt>にふだ</rt></ruby>', '<ruby>巻物<rt>まきもの</rt></ruby>の<ruby>軸<rt>じく</rt></ruby>', '<ruby>建物<rt>たてもの</rt></ruby>の<ruby>屋根<rt>やね</rt></ruby>のかざり'],
    ans: 1,
    why: '<ruby>題箋軸<rt>だいせんじく</rt></ruby>は、<ruby>見出<rt>みだ</rt></ruby>し（<ruby>題箋<rt>だいせん</rt></ruby>）の<ruby>部分<rt>ぶぶん</rt></ruby>を<ruby>外側<rt>そとがわ</rt></ruby>に作り出した<ruby>巻物<rt>まきもの</rt></ruby>の<ruby>軸<rt>じく</rt></ruby>です。この<ruby>木簡<rt>もっかん</rt></ruby>は、その<ruby>題箋<rt>だいせん</rt></ruby>の<ruby>部分<rt>ぶぶん</rt></ruby>にあたります。',
  },
  {
    q: 'この木簡が見つかったのは、どこでしょう？',
    opts: ['お寺の井戸', '田んぼのあぜ道', '<ruby>邸宅跡<rt>ていたくあと</rt></ruby>の<ruby>柱穴<rt>ちゅうけつ</rt></ruby>'],
    ans: 2,
    why: '<ruby>多賀城<rt>たがじょう</rt></ruby><ruby>政庁<rt>せいちょう</rt></ruby><ruby>正殿<rt>せいでん</rt></ruby>に<ruby>匹敵<rt>ひってき</rt></ruby>する<ruby>大型建物<rt>おおがたたてもの</rt></ruby>があった<ruby>邸宅跡<rt>ていたくあと</rt></ruby>の、<ruby>柱穴<rt>ちゅうけつ</rt></ruby>から<ruby>出土<rt>しゅつど</rt></ruby>しました。',
  },
  {
    q: '陸奥守が、<ruby>餞別<rt>せんべつ</rt></ruby>として贈ったものは何でしょう？',
    opts: ['馬', '刀', '米'],
    ans: 0,
    why: '<ruby>按察使<rt>あぜち</rt></ruby>だった<ruby>役人<rt>やくにん</rt></ruby>が<ruby>右大臣<rt>うだいじん</rt></ruby>に<ruby>昇進<rt>しょうしん</rt></ruby>したとき、<ruby>陸奥守<rt>むつのかみ</rt></ruby>は<ruby>餞別<rt>せんべつ</rt></ruby>として<ruby>駿馬<rt>しゅんめ</rt></ruby>（すぐれた馬）を<ruby>贈<rt>おく</rt></ruby>ったと<ruby>考<rt>かんが</rt></ruby>えられています。',
  },
];

// ===== 以下は動かすための部分（ふつうは触らなくてOK） =====
// クイズは「③ クイズ」の画面の中に表示されます。
// ほかの画面に行って戻ってきても、途中の状態はそのまま残ります。
const body = document.getElementById('quiz-body');
let i = 0, score = 0;
let ready = false; // 最初の表示のときは、フォーカスを動かさない

const show = (html) => {
  body.innerHTML = html;
  if (ready) body.focus({ preventScroll: true });
};

function ask() {
  const { q, opts } = QUIZ[i];
  show(`
    <p class="step">もんだい ${i + 1} / ${QUIZ.length}</p>
    <p class="q">${q}</p>
    <ol class="opts">${opts.map((o, n) =>
    `<li><button data-n="${n}"><span class="num">${n + 1}</span><span>${o}</span></button></li>`).join('')}</ol>
    <p class="tap">正しいと思う答えをタップしてね</p>`);
}

function answer(n) {
  const { opts, ans, why } = QUIZ[i];
  const ok = n === ans;
  if (ok) score++;
  show(`
    <div class="res-head">
      <div class="mark ${ok ? 'ok' : 'ng'}" role="img" aria-label="${ok ? '正解' : '不正解'}"></div>
      <h3 class="res-title">${ok
      ? '<ruby>正解<rt>せいかい</rt></ruby>!!'
      : '<ruby>不正解<rt>ふせいかい</rt></ruby>…'}</h3>
    </div>
    <p class="ans">正しいのは ${ans + 1} の「<mark>${opts[ans]}</mark>」</p>
    <p>${why}</p>
    <div class="btns"><button class="next">${i + 1 < QUIZ.length ? 'つぎのもんだいへ' : '結果を見る'}</button></div>`);
}

function finish() {
  const all = score === QUIZ.length;
  show(`
    <p class="step">けっか</p>
    <h3 class="res-title">${score} / ${QUIZ.length} 問 正解</h3>
    <p class="ans">${all ? '全問正解！ すごい！' : score ? 'よくできました！ 説明をもう一度読むと、全問正解できるかも。' : '説明を読んで、もう一度ちょうせんしてみよう！'}</p>
    <div class="btns">
      <button class="again">もう一度</button>
      <button data-step="1"><ruby>説明<rt>せつめい</rt></ruby>にもどる</button>
    </div>`);
}

// 選択肢・次へ・もう一度 のクリックをまとめて受け取る
// （data-step のボタンは steps.js が画面を切りかえます）
body.addEventListener('click', (e) => {
  const opt = e.target.closest('[data-n]');
  if (opt) return answer(Number(opt.dataset.n));
  if (e.target.closest('.next')) { i++; return i < QUIZ.length ? ask() : finish(); }
  if (e.target.closest('.again')) { i = 0; score = 0; ask(); }
});

// 最初の問題を用意しておく
ask();
ready = true;