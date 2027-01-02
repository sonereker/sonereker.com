const PRODUCTS = {
  koy: ['Ekşi mayalı köy ekmeği', '900 g', 160],
  siyez: ['Siyez ekmeği', '800 g', 210],
  cavdar: ['Çavdar ekmeği', '750 g', 190],
  bugday: ['Tam buğday tava ekmeği', '700 g', 150],
  baget: ['Ekşi mayalı baget', '300 g', 80],
  kavanoz: ['Canlı ekşi maya', '250 g kavanoz', 180],
  kuru: ['Kuru ekşi maya', '100 g paket', 120],
  yas: ['Yaş maya', '42 g kalıp', 25],
};
const YEASTS = {
  y_canli: [0.2, 'Oda sıcaklığında 4–6 saat kabart, sonra bir gece buzdolabında beklet.'],
  y_kuru: [0.05, 'Önce ılık suyla canlandır, sonra hamuru 8–12 saat mayalandır.'],
  y_yas: [0.03, 'Ilık bir yerde 1–2 saat kabart, aynı gün pişir.'],
};
const DELIVERY = 60;
const KEY = 'ekmekvemaya-sepet';

const $ = (id) => document.getElementById(id);
const tl = (n) => `${n.toLocaleString('tr-TR')} ₺`;

// Keys look like "koy" or "koy:sliced"
let cart = {};
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    cart = Object.fromEntries(
      Object.entries(saved).filter(([k, n]) => Object.hasOwn(PRODUCTS, k.split(':')[0]) && Number.isInteger(n) && n > 0),
    );
  } catch {
    cart = {};
  }
}

const lines = () =>
  Object.entries(cart).map(([key, n]) => {
    const [id, cut] = key.split(':');
    const [name, size, price] = PRODUCTS[id];
    return { key, id, n, size, name: cut === 'sliced' ? `${name}, dilimlenmiş` : name, sum: n * price };
  });

function change(key, by) {
  const n = (cart[key] || 0) + by;
  if (n > 0) cart[key] = n;
  else delete cart[key];
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {}
  render();
}

const lineHtml = (l, controls) => `<div class="line"><img src="img/${l.id}.webp" alt=""><div><b>${l.name}</b>${
  controls
    ? `<span class="qty"><button type="button" data-by="-1" data-key="${l.key}" aria-label="${l.name}, azalt">−</button><span>${l.n}</span><button type="button" data-by="1" data-key="${l.key}" aria-label="${l.name}, artır">+</button></span>`
    : `${l.n} adet, ${l.size}`
}</div><span class="num">${tl(l.sum)}</span></div>`;
const sumHtml = (label, n) => `<div class="sum"><span>${label}</span><span class="num">${tl(n)}</span></div>`;

function render() {
  const ls = lines();
  const total = ls.reduce((t, l) => t + l.sum, 0);
  document.querySelectorAll('[data-count]').forEach((e) => (e.textContent = ls.reduce((t, l) => t + l.n, 0)));
  if ($('satirlar')) {
    $('satirlar').innerHTML = ls.length
      ? ls.map((l) => lineHtml(l, true)).join('') + sumHtml('Ara toplam', total) + '<a class="go" href="odeme.html">Siparişi tamamla</a>'
      : '<p>Sepetin boş. Raftan bir ekmek ya da maya ekle.</p>';
  }
  if ($('ozet')) {
    const delivery = $('t1').checked ? DELIVERY : 0;
    $('ozet').innerHTML = ls.length
      ? ls.map((l) => lineHtml(l, false)).join('') + sumHtml('Ara toplam', total) + sumHtml('Teslimat', delivery) + sumHtml('Toplam', total + delivery)
      : '<p>Sepetin boş. <a href="./#ekmekler">Ekmeklere bak</a></p>';
    $('gonder').disabled = !ls.length;
  }
}

function updateCalculator() {
  const flour = Number($('un').value);
  const [ratio, time] = YEASTS[document.querySelector('[data-pick][aria-pressed=true]').dataset.pick];
  const g = (n) => `${Math.round(n).toLocaleString('tr-TR')} g`;
  $('un-g').textContent = flour.toLocaleString('tr-TR');
  $('maya-g').textContent = g(flour * ratio);
  $('su-g').textContent = g(flour * 0.68);
  $('tuz-g').textContent = g(flour * 0.02);
  $('sure').textContent = time;
}

let qty = 1;
function setQty(n) {
  qty = Math.max(1, n);
  $('adet').textContent = qty;
  $('fiyat').textContent = tl(PRODUCTS.koy[2] * qty);
}

document.addEventListener('click', (e) => {
  const dialog = $('sepet');
  if (e.target === dialog) return dialog.close();
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.add) {
    change(b.dataset.add, 1);
    dialog.showModal();
  } else if (b.dataset.key) {
    const { key, by } = b.dataset;
    change(key, Number(by));
    (dialog.querySelector(`[data-key="${key}"][data-by="${by}"]`) || dialog.querySelector('[data-close]')).focus();
  } else if ('open' in b.dataset) {
    dialog.showModal();
  } else if ('close' in b.dataset) {
    dialog.close();
  } else if (b.dataset.pick) {
    b.parentElement.querySelectorAll('[data-pick]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    if ($('un')) updateCalculator();
  } else if (b.id === 'az' || b.id === 'cok') {
    setQty(qty + (b.id === 'cok' ? 1 : -1));
  } else if (b.id === 'ekle') {
    const sliced = document.querySelector('[data-pick=sliced]').getAttribute('aria-pressed') === 'true';
    change(sliced ? 'koy:sliced' : 'koy', qty);
    setQty(1);
    dialog.showModal();
  }
});

$('un')?.addEventListener('input', updateCalculator);
$('odeme')?.addEventListener('change', render);
$('odeme')?.addEventListener('submit', (e) => {
  e.preventDefault();
  $('bilgi').textContent = 'Bu bir tasarım önizlemesi. Sipariş alınmadı, bilgilerin gönderilmedi.';
});
window.addEventListener('pageshow', () => {
  load();
  render();
});
load();
render();
if ($('un')) updateCalculator();
