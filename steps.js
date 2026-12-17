// ===== 3つの画面（① 3D → ② 説明 → ③ クイズ）の切りかえ =====
// ※ quiz.js と名前（show など）がぶつからないよう、全体を () で包んでいます
(() => {
// data-step="0〜2" が付いたボタンを押すと、その画面に移ります。
// URLの末尾が #s1 / #s2 / #s3 に変わるので、ブラウザの「戻る」や再読み込みでも同じ画面になります。
const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = [...document.querySelectorAll('[role="tabpanel"]')];

const fromHash = () => {
  const m = location.hash.match(/^#s([1-3])$/);
  return m ? Number(m[1]) - 1 : 0;
};

function show(n, { moveFocus = true } = {}) {
  tabs.forEach((t, k) => {
    t.setAttribute('aria-selected', String(k === n));
    t.tabIndex = k === n ? 0 : -1;
  });
  panels.forEach((p, k) => { p.hidden = k !== n; });
  document.body.dataset.step = n; // CSSで画面ごとの見た目を変えるため
  if (moveFocus) {
    window.scrollTo(0, 0);
    panels[n].focus({ preventScroll: true });
  }
}

let keepFocus = false;
const go = (n) => { location.hash = `#s${n + 1}`; };

// ボタン（上のタブ・下の「つぎへ／もどる」・クイズ内のボタン）
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (b) go(Number(b.dataset.step));
});

// ← → キーでタブを移動
document.querySelector('.steps').addEventListener('keydown', (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  keepFocus = true; // キー操作のときは、フォーカスをタブに残す
  go((fromHash() + d + tabs.length) % tabs.length);
});

// data-goto="id" のボタン：同じ画面の中の、その場所までスクロールする（例：出土地の「地図で見る」）
// ※ ページの # は画面の切りかえに使っているので、リンクではなくスクロールで移動します
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-goto]');
  const el = g && document.getElementById(g.dataset.goto);
  if (!el) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  el.focus({ preventScroll: true });
});

window.addEventListener('hashchange', () => {
  const n = fromHash();
  show(n, { moveFocus: !keepFocus });
  if (keepFocus) tabs[n].focus();
  keepFocus = false;
});
show(fromHash(), { moveFocus: false });
})();