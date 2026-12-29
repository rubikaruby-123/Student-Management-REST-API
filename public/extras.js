(() => {
const pick = $('themePick');
let theme = null;
try { theme = localStorage.getItem('theme'); } catch {}
// First visit: follow the device's light or dark setting.
if (theme === null) theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : '';
document.body.dataset.theme = pick.value = theme;
pick.onchange = () => { document.body.dataset.theme = pick.value; localStorage.setItem('theme', pick.value); };

async function board() {
  const { data } = await request('/api/board');
  for (const kind of ['notice','exam','class']) {
    const rows = data.filter(r => r.kind === kind);
    $('list-' + kind).innerHTML = rows.length ? rows.map(r => `<li><div><strong>${escapeHTML(r.title)}</strong><small>${r.day} ${escapeHTML(r.detail || '')}</small></div><button class="icon-btn delete" data-id="${r.id}" aria-label="Remove">×</button></li>`).join('') : '<li class="muted">Nothing added yet.</li>';
  }
}
async function toppers() {
  const { data } = await request('/api/records/marks');
  $('topList').innerHTML = data.length ? [...data].sort((a,b) => b.score - a.score).slice(0,5).map(r => `<li>${escapeHTML(r.full_name)}, ${escapeHTML(r.subject)}: <b>${Number(r.score)}</b></li>`).join('') : '<li class="muted">Save marks to see the list.</li>';
}
const fail = e => notify(e.message, true);
$('boardForm').onsubmit = async e => {
  e.preventDefault();
  try {
    notify((await request('/api/board', { method:'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.target))) })).message);
    e.target.reset(); await board();
  } catch (error) { fail(error); }
};
$('planner').addEventListener('click', async e => {
  const b = e.target.closest('[data-id]');
  if (!b || !confirm('Remove this item?')) return;
  try { await request('/api/board/' + b.dataset.id, { method:'DELETE' }); await board(); } catch (error) { fail(error); }
});
// The marks chart area redraws after each record change, so refresh the list then too.
new MutationObserver(() => toppers().catch(fail)).observe($('deptChart'), { childList:true });
board().catch(fail); toppers().catch(fail);

if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const seen = new IntersectionObserver(items => items.forEach(i => { if (i.isIntersecting) { i.target.classList.add('in'); seen.unobserve(i.target); } }));
document.querySelectorAll('.panel, .tile, .students-panel').forEach(el => { el.classList.add('reveal'); seen.observe(el); });
document.querySelectorAll('.tile').forEach(t => {
  t.onpointermove = e => { const r = t.getBoundingClientRect(); t.style.transform = `perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`; };
  t.onpointerleave = () => t.style.transform = '';
});
document.querySelectorAll('.stat-value').forEach(el => {
  const watch = new MutationObserver(() => {
    const end = Number(el.textContent);
    if (!end) return;
    watch.disconnect();
    const start = performance.now();
    const step = now => { const p = Math.max(0, Math.min((now - start) / 900, 1)); el.textContent = Math.round(end * p); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  watch.observe(el, { childList:true });
});
})();
