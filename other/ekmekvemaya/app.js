const PRODUCTS = {
  yas: ['Yaş Tatlı Maya', 'paket', 300],
  kuru: ['Kuru Tatlı Maya', 'paket', 300],
};
const WHATSAPP = '905356884785';
const KEY = 'ekmekvemaya-sepet';

const $ = (id) => document.getElementById(id);
const tl = (n) => `${n.toLocaleString('tr-TR')} ₺`;

let cart = {};
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    cart = Object.fromEntries(
      Object.entries(saved).filter(([k, n]) => Object.hasOwn(PRODUCTS, k) && Number.isInteger(n) && n > 0),
    );
  } catch {
    cart = {};
  }
}

const lines = () =>
  Object.entries(cart).map(([id, n]) => {
    const [name, size, price] = PRODUCTS[id];
    return { id, n, name, size, sum: n * price };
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

const lineHtml = (l, controls) => `<div class="line"><img src="img/${l.id}.webp?v=2" alt=""><div><b>${l.name}</b>${
  controls
    ? `<span class="qty"><button type="button" data-by="-1" data-key="${l.id}" aria-label="${l.name}, azalt">−</button><span>${l.n}</span><button type="button" data-by="1" data-key="${l.id}" aria-label="${l.name}, artır">+</button></span>`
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
      : '<p>Sepetin boş. Yaş ya da kuru maya ekle.</p>';
  }
  if ($('ozet')) {
    for (const id of ['adres', 'ilce', 'il']) {
      $(id).disabled = !$('t1').checked;
      $(id).parentElement.hidden = $(id).disabled;
    }
    $('ozet').innerHTML = ls.length
      ? ls.map((l) => lineHtml(l, false)).join('') + sumHtml('Toplam', total) + ($('t1').checked ? '<p>Teslimat ücreti dahil değildir.</p>' : '')
      : '<p>Sepetin boş. <a href="./#mayalar">Mayalara bak</a></p>';
    $('gonder').disabled = !ls.length;
  }
}

let qty = 1;
function setQty(n) {
  qty = Math.max(1, n);
  $('adet').textContent = qty;
  $('fiyat').textContent = tl(PRODUCTS[$('ekle').dataset.id][2] * qty);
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
  } else if (b.id === 'az' || b.id === 'cok') {
    setQty(qty + (b.id === 'cok' ? 1 : -1));
  } else if (b.id === 'ekle') {
    change(b.dataset.id, qty);
    setQty(1);
    dialog.showModal();
  }
});

$('odeme')?.addEventListener('change', render);
function orderText() {
  const ls = lines();
  const val = (id) => $(id).value.trim();
  const delivery = $('t1').checked;
  return [
    'Merhaba, sipariş vermek istiyorum.',
    '',
    ...ls.map((l) => `${l.n} x ${l.name} (${l.size}): ${tl(l.sum)}`),
    `Toplam: ${tl(ls.reduce((t, l) => t + l.sum, 0))}${delivery ? ' (teslimat hariç)' : ''}`,
    '',
    `Ad soyad: ${val('ad')}`,
    delivery ? `Adrese teslim: ${val('adres')}, ${val('ilce')} / ${val('il')}` : 'Elden teslim alacağım',
  ].join('\n');
}

$('odeme')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(orderText())}`;
  $('bilgi').innerHTML = `Siparişin bize ulaşması için WhatsApp'ta mesajı gönder. <a href="${url}" target="_blank" rel="noopener">WhatsApp açılmadıysa buraya dokun</a>`;
  window.open(url, '_blank');
});
window.addEventListener('pageshow', () => {
  load();
  render();
});
load();
render();
