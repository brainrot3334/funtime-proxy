const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CUR = '\u20bd';
const money = (c) => (c / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + CUR;
const API = window.FT_API_BASE || ''; // \u0430\u0434\u0440\u0435\u0441 API \u0438\u0437 config.js

// \u043f\u043e\u0441\u043b\u0435 \u0432\u0445\u043e\u0434\u0430 \u0442\u043e\u043a\u0435\u043d \u043f\u0440\u0438\u0445\u043e\u0434\u0438\u0442 \u0432\u043e \u0444\u0440\u0430\u0433\u043c\u0435\u043d\u0442\u0435 #token=...: \u0441\u043e\u0445\u0440\u0430\u043d\u044f\u0435\u043c \u0438 \u0443\u0431\u0438\u0440\u0430\u0435\u043c \u0438\u0437 \u0430\u0434\u0440\u0435\u0441\u043d\u043e\u0439 \u0441\u0442\u0440\u043e\u043a\u0438
if (location.hash.startsWith('#token=')) {
  localStorage.setItem('ft_token', location.hash.slice(7));
  history.replaceState(null, '', location.pathname + location.search);
}

async function api(path, opts = {}) {
  const token = localStorage.getItem('ft_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}/api${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (res.status === 401 && token) localStorage.removeItem('ft_token');
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `\u041e\u0448\u0438\u0431\u043a\u0430 ${res.status}`);
  return data;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t.timer);
  t.timer = setTimeout(() => t.classList.remove('show'), 3000);
}
