// =============================================
// 今週のメニュー — データ取得と描画
// =============================================
//
// [将来のS3移行手順]
// 1. 下記 weeklyMenuData をコメントアウト or 削除
// 2. loadMenu() 内の fetchMenu() 呼び出しのコメントを外す
// 3. MENU_JSON_URL を実際のS3バケットURLに変更する
//
// S3に配置するJSONのフォーマットは weeklyMenuData と同じ構造を想定:
// {
//   "weekOf": "YYYY-MM-DD",
//   "items": [{ "id", "name", "description", "price", "category" }]
// }

const MENU_JSON_URL = './menu/weekly.json'; // S3移行時はフルURLに変更

// ダミーデータ（S3移行時に削除）
const weeklyMenuData = {
  weekOf: '2026-05-04',
  items: [
    {
      id: 1,
      name: '国産牛肉の赤ワイン煮込み',
      description:
        '厳選した国産牛をじっくりと赤ワインで煮込んだ本格フレンチ風メインディッシュ。' +
        'ライス・スープ・サラダ付き。',
      price: 1200,
      category: 'メイン',
      image: './pictures/barmenu1.jpg',
    },
    {
      id: 2,
      name: 'ミートボール with ピクルス（ハンガリー風）',
      description:
        'スパイスが香る本格ハンガリースタイルのミートボール。自家製ピクルスを添えて。' +
        'ライス・スープ・サラダ付き。',
      price: 1100,
      category: 'メイン',
      image: './pictures/barmenu2.jpg',
    },
    {
      id: 3,
      name: 'シーザーサラダプレート',
      description:
        '新鮮な季節野菜に自家製クリーミーシーザードレッシングをたっぷりと。スープ付き。',
      price: 950,
      category: 'サラダ',
      image: './pictures/barmenu3.jpg',
    },
  ],
};

// S3からJSONを取得する関数（移行後に使用）
async function fetchMenu() {
  const res = await fetch(MENU_JSON_URL);
  if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
  return res.json();
}

function formatWeekLabel(dateStr) {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${y}年${m}月${day}日の週`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderMenu(data) {
  const weekEl  = document.getElementById('menu-week');
  const cardsEl = document.getElementById('menu-cards');
  if (!cardsEl) return;

  if (weekEl) {
    weekEl.textContent = formatWeekLabel(data.weekOf);
  }

  cardsEl.innerHTML = data.items
    .map(
      (item) => `
    <article class="menu-card">
      ${item.image ? `<div class="menu-card__img"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy"></div>` : ''}
      <div class="menu-card__body">
        <span class="menu-card__category">${escapeHtml(item.category)}</span>
        <h3 class="menu-card__name">${escapeHtml(item.name)}</h3>
        <p class="menu-card__desc">${escapeHtml(item.description)}</p>
        <p class="menu-card__price">
          ¥${Number(item.price).toLocaleString('ja-JP')}
          <span>（税込）</span>
        </p>
      </div>
    </article>`
    )
    .join('');
}

function showMenuError() {
  const cardsEl = document.getElementById('menu-cards');
  const weekEl  = document.getElementById('menu-week');
  if (weekEl)  weekEl.textContent = '';
  if (cardsEl) {
    cardsEl.innerHTML =
      '<p style="text-align:center;color:#6b6560;">メニューを読み込めませんでした。しばらくしてからお試しください。</p>';
  }
}

async function loadMenu() {
  // --- ダミーデータを使う場合（現在） ---
  renderMenu(weeklyMenuData);

  // --- S3移行後はここを有効化してダミーデータ行を削除 ---
  // try {
  //   const data = await fetchMenu();
  //   renderMenu(data);
  // } catch (err) {
  //   console.error('メニュー取得エラー:', err);
  //   showMenuError();
  // }
}

// =============================================
// ヘッダー スクロール制御
// =============================================
const header = document.getElementById('site-header');

window.addEventListener(
  'scroll',
  () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  },
  { passive: true }
);

// =============================================
// モバイルナビゲーション
// =============================================
const navToggle = document.getElementById('nav-toggle');
const navMenu   = document.getElementById('nav-menu');

navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// =============================================
// スクロールフェードインアニメーション
// =============================================
function initRevealAnimations() {
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  const singles = [
    '.concept-block__header',
    '.concept-block__desc',
    '.section-title-wrap',
    '#access .section-title',
    '.menu-note',
    '.menu-instagram',
    '.barmenu-feature__text',
    '.barmenu-feature__img',
    '.reserve-cta',
    '.access-grid',
  ];

  singles.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  });

  // スタガー（グループ内で段階的に遅延）
  const staggerGroups = [
    '.concept-block__photos .concept-block__fig',
    '.menu-cards .menu-card',
    '.barmenu-thumbs figure',
  ];

  staggerGroups.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 0.1}s`;
      observer.observe(el);
    });
  });

  // バーメニュー特集：左右からスライドイン
  const featureText = document.querySelector('.barmenu-feature__text');
  const featureImg  = document.querySelector('.barmenu-feature__img');
  if (featureText) featureText.classList.add('reveal--left');
  if (featureImg)  featureImg.classList.add('reveal--right');
}

// =============================================
// 初期化
// =============================================
loadMenu();
initRevealAnimations();
