let me = null, cat = 'all', timer;
const CATS = { all: '\u0412\u0441\u0435', currency: '\u0412\u0430\u043b\u044e\u0442\u0430', kits: '\u041a\u0438\u0442\u044b', accounts: '\u0410\u043a\u043a\u0430\u0443\u043d\u0442\u044b', proxies: '\u041f\u0440\u043e\u043a\u0441\u0438' };

addEventListener('scroll', () => {
  $('.bg').style.transform = `translateY(${scrollY * 0.15}px) scale(1.1)`;
}, { passive: true });

async function loadMe() {
  me = (await api('/me')).user;
  $('#authBox').innerHTML = me
    ? `<span class="who">${esc(me.name || me.email)}</span><button class="btn ghost" id="logout">\u0412\u044b\u0439\u0442\u0438</button>`
    : `<a class="btn" href="${API}/auth/google">\u0412\u043e\u0439\u0442\u0438 \u0447\u0435\u0440\u0435\u0437 Google</a>`;
  if (me) $('#logout').onclick = () => { localStorage.removeItem('ft_token'); location.reload(); };
  $('#adminLink').hidden = !me || !['owner', 'moderator'].includes(me.role);
  $('#listingForm').hidden = !me;
}

function renderChips() {
  $('#chips').innerHTML = Object.entries(CATS).map(([k, v]) =>
    `<button class="chip${k === cat ? ' on' : ''}" data-cat="${k}">${v}</button>`).join('');
}

function productCard(p) {
  const ok = p.stock > 0, dis = ok ? '' : 'disabled';
  return `<article class="card">
    <span class="tag">${CATS[p.category]}</span>
    <h3>${esc(p.title)}</h3>
    <p class="muted">${esc(p.description)}</p>
    <div class="row between"><b class="price">${money(p.price_cents)}</b>
      <span class="${ok ? 'ok' : 'bad'}">${ok ? '\u0412 \u043d\u0430\u043b\u0438\u0447\u0438\u0438: ' + p.stock : '\u041d\u0435\u0442 \u0432 \u043d\u0430\u043b\u0438\u0447\u0438\u0438'}</span></div>
    <div class="row"><input class="qty" type="number" min="1" max="${Math.max(1, p.stock)}" value="1" ${dis}>
      <button class="btn" data-buy="${p.id}" ${dis}>\u041a\u0443\u043f\u0438\u0442\u044c</button></div>
  </article>`;
}

async function loadProducts() {
  $('#products').innerHTML = '<div class="skel"></div>'.repeat(4);
  const q = new URLSearchParams({ q: $('#search').value.trim() });
  if (cat !== 'all') q.set('category', cat);
  const list = await api('/products?' + q);
  $('#products').innerHTML = list.length ? list.map(productCard).join('') : '<p class="muted">\u041d\u0438\u0447\u0435\u0433\u043e \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u043e</p>';
}

async function loadListings() {
  const list = await api('/p2p/listings');
  $('#listings').innerHTML = list.length ? list.map((l) => `<div class="item row between">
      <div><b>${esc(l.title)}</b><div class="muted">${CATS[l.category]} \xb7 ${esc(l.server || '\u2014')} \xb7 ${esc(l.seller)}</div></div>
      <div>${l.amount} \u0448\u0442. \xd7 ${money(l.unit_price_cents)}</div>
      <div class="row"><input class="qty" type="number" min="1" max="${l.amount}" value="${l.amount}">
        <button class="btn" data-trade="${l.id}">\u041a\u0443\u043f\u0438\u0442\u044c</button></div>
    </div>`).join('') : '<p class="muted">\u041b\u043e\u0442\u043e\u0432 \u043f\u043e\u043a\u0430 \u043d\u0435\u0442</p>';
}

function tradeButtons(t) {
  const b = (act, label, cls = '') => `<button class="btn ${cls}" data-act="${act}" data-id="${t.id}">${label}</button>`;
  const main = t.seller_id === me.id ? b('complete', '\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044c \u043f\u0435\u0440\u0435\u0434\u0430\u0447\u0443') : b('cancel', '\u041e\u0442\u043c\u0435\u043d\u0438\u0442\u044c \u0438 \u0432\u0435\u0440\u043d\u0443\u0442\u044c \u0434\u0435\u043d\u044c\u0433\u0438', 'ghost');
  return `<div class="row">${main}${b('dispute', '\u0421\u043f\u043e\u0440', 'ghost')}</div>`;
}

async function loadCabinet() {
  if (!me) {
    $('#cabinet').innerHTML = '<p class="muted">\u0412\u043e\u0439\u0434\u0438\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 Google, \u0447\u0442\u043e\u0431\u044b \u0432\u0438\u0434\u0435\u0442\u044c \u0437\u0430\u043a\u0430\u0437\u044b \u0438 \u0441\u0434\u0435\u043b\u043a\u0438.</p>';
    return;
  }
  const [orders, trades] = await Promise.all([api('/orders'), api('/p2p/trades')]);
  $('#cabinet').innerHTML = `
    <div class="row between"><div>\u0411\u0430\u043b\u0430\u043d\u0441: <b class="price">${money(me.balance_cents)}</b></div>
      <form id="tgForm" class="row"><input name="tg" placeholder="@username \u0432 Telegram"
        value="${me.telegram_handle ? esc('@' + me.telegram_handle) : ''}"><button class="btn ghost">\u0421\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c</button></form></div>
    <h3>\u0417\u0430\u043a\u0430\u0437\u044b</h3>
    ${orders.map((o) => `<div class="item"><b>${esc(o.title)}</b> \xd7 ${o.quantity} \xb7 ${money(o.total_cents)}
      \xb7 <span class="tag">${o.status}</span>${o.delivery_data ? `<pre>${esc(o.delivery_data)}</pre>` : ''}</div>`).join('')
      || '<p class="muted">\u0417\u0430\u043a\u0430\u0437\u043e\u0432 \u043d\u0435\u0442</p>'}
    <h3>P2P-\u0441\u0434\u0435\u043b\u043a\u0438</h3>
    ${trades.map((t) => `<div class="item"><b>${esc(t.title)}</b> \xb7 ${t.amount} \u0448\u0442. \xb7 ${money(t.total_cents)}
      \xb7 <span class="tag">${t.status}</span>${t.status === 'open' ? tradeButtons(t) : ''}</div>`).join('')
      || '<p class="muted">\u0421\u0434\u0435\u043b\u043e\u043a \u043d\u0435\u0442</p>'}`;
  $('#tgForm').onsubmit = saveTelegram;
}

async function buy(id, qty) {
  if (!me) return toast('\u0421\u043d\u0430\u0447\u0430\u043b\u0430 \u0432\u043e\u0439\u0434\u0438\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 Google');
  await api('/orders', { method: 'POST', body: { product_id: Number(id), quantity: Number(qty) } });
  toast('\u0417\u0430\u043a\u0430\u0437 \u043e\u0444\u043e\u0440\u043c\u043b\u0435\u043d');
  await Promise.all([loadMe(), loadProducts(), loadCabinet()]);
}

async function buyP2P(id, amount) {
  if (!me) return toast('\u0421\u043d\u0430\u0447\u0430\u043b\u0430 \u0432\u043e\u0439\u0434\u0438\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 Google');
  await api(`/p2p/listings/${id}/buy`, { method: 'POST', body: { amount: Number(amount) } });
  toast('\u0421\u0434\u0435\u043b\u043a\u0430 \u043e\u0442\u043a\u0440\u044b\u0442\u0430: \u043e\u043f\u043b\u0430\u0442\u0430 \u0443\u0434\u0435\u0440\u0436\u0430\u043d\u0430 \u0434\u043e \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0438\u044f \u043f\u0440\u043e\u0434\u0430\u0432\u0446\u043e\u043c');
  await Promise.all([loadMe(), loadListings(), loadCabinet()]);
}

async function saveTelegram(e) {
  e.preventDefault();
  try {
    await api('/me', { method: 'PATCH', body: { telegram_handle: new FormData(e.target).get('tg').trim() } });
    toast('\u0421\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u043e');
    await loadMe();
  } catch (err) {
    toast(err.message);
  }
}

document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  try {
    if (b.dataset.cat) { cat = b.dataset.cat; renderChips(); await loadProducts(); }
    else if (b.dataset.buy) await buy(b.dataset.buy, b.previousElementSibling.value);
    else if (b.dataset.trade) await buyP2P(b.dataset.trade, b.previousElementSibling.value);
    else if (b.dataset.act) {
      await api(`/p2p/trades/${b.dataset.id}/${b.dataset.act}`, { method: 'POST' });
      toast('\u0413\u043e\u0442\u043e\u0432\u043e');
      await loadCabinet();
    }
  } catch (err) {
    toast(err.message);
  }
});

renderChips();
$('#search').oninput = () => { clearTimeout(timer); timer = setTimeout(loadProducts, 300); };
$('#listingForm').onsubmit = async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  try {
    await api('/p2p/listings', { method: 'POST', body: {
      category: f.get('category'), title: f.get('title'), server: f.get('server'),
      amount: Number(f.get('amount')), unit_price_cents: Math.round(Number(f.get('price')) * 100),
    } });
    e.target.reset();
    toast('\u041b\u043e\u0442 \u043e\u043f\u0443\u0431\u043b\u0438\u043a\u043e\u0432\u0430\u043d');
    await loadListings();
  } catch (err) {
    toast(err.message);
  }
};

(async () => {
  await loadMe();
  await Promise.all([loadProducts(), loadListings(), loadCabinet()]);
})().catch((e) => toast(e.message));
