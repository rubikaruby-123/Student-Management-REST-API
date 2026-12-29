(() => {
const forms = {
  attendance: { fields: [['day','date'],['state',['Present','Absent','Late']]], show: r => `${r.day}: ${r.state}` },
  fees: { fields: [['amount','number'],['paid_on','date']], show: r => `₹${Number(r.amount).toLocaleString('en-IN')} on ${r.paid_on}` },
  marks: { fields: [['subject','text'],['score','number']], show: r => `${r.subject}: ${Number(r.score)}/100` }
};
const names = { day:'Date', state:'Attendance', amount:'Amount (₹)', paid_on:'Paid on', subject:'Subject', score:'Score' };
let tab = 'attendance';

function bars(id, rows, format) {
  const max = Math.max(...rows.map(r => Number(r.value)), 1);
  $(id).innerHTML = rows.length ? rows.map(r => `<div class="bar"><span>${escapeHTML(r.label)}</span><i style="width:${Number(r.value)/max*100}%"></i><b>${format(Number(r.value))}</b></div>`).join('') : '<p class="muted">No data yet.</p>';
}
async function stats() {
  const { data } = await request('/api/records/stats');
  bars('deptChart', data.departments, v => v);
  bars('feeChart', data.fees, v => '₹' + v.toLocaleString('en-IN'));
  $('attRate').textContent = data.attendanceRate == null ? '—' : Number(data.attendanceRate) + '%';
  $('avgScore').textContent = data.averageScore == null ? '—' : Number(data.averageScore);
}
async function list() {
  const current = tab;
  const { data } = await request('/api/records/' + current);
  if (current !== tab) return;
  $('recordList').innerHTML = data.length ? data.map(r => `<li><strong>${escapeHTML(r.full_name)}</strong><span>${escapeHTML(forms[current].show(r))}</span><button class="icon-btn delete" data-id="${r.id}" aria-label="Delete record">×</button></li>`).join('') : '<li class="muted">No records yet. Save the first one above.</li>';
}
async function students() {
  const { data } = await request('/api/students');
  $('recordStudent').innerHTML = '<option value="">Select student</option>' + data.map(s => `<option value="${s.id}">${escapeHTML(s.full_name)}</option>`).join('');
}
function draw() {
  $('recordFields').innerHTML = forms[tab].fields.map(([key, type]) => `<label>${names[key]}${Array.isArray(type) ? `<select name="${key}">${type.map(o => `<option>${o}</option>`).join('')}</select>` : `<input name="${key}" type="${type}" step="any" required>`}</label>`).join('');
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
}
const fail = e => notify(e.message, true);
const refresh = () => Promise.all([stats(), list(), students()]).catch(fail);

document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); list().catch(fail); });
$('recordForm').onsubmit = async e => {
  e.preventDefault();
  try {
    const result = await request('/api/records/' + tab, { method:'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
    notify(result.message); refresh();
  } catch (error) { fail(error); }
};
$('recordList').onclick = async e => {
  const button = e.target.closest('[data-id]');
  if (!button || !confirm('Delete this record?')) return;
  try { await request(`/api/records/${tab}/${button.dataset.id}`, { method:'DELETE' }); refresh(); } catch (error) { fail(error); }
};

// Task checklist, remembered in this browser.
const boxes = [...document.querySelectorAll('#task input')];
let saved = [];
try { saved = JSON.parse(localStorage.getItem('taskSteps')) || []; } catch {}
const progress = () => {
  const done = boxes.map(b => b.checked);
  $('taskProgress').value = done.filter(Boolean).length;
  localStorage.setItem('taskSteps', JSON.stringify(done));
};
boxes.forEach((b, i) => { b.checked = !!saved[i]; b.onchange = progress; });

// Refresh charts whenever the student table changes.
let timer;
new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(refresh, 300); }).observe($('studentRows'), { childList:true });
progress(); draw(); refresh();
})();
