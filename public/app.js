const API = '/api/students';
const $ = (id) => document.getElementById(id);
let toastTimer;

function initials(name='Student') { return name.trim().split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase(); }
function escapeHTML(value='') { return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function notify(message, error=false) { const el=$('toast'); el.textContent=message; el.style.borderColor=error?'#ff929d88':'#55d6a466'; el.style.color=error?'#ffb1b8':'#a2efcb'; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),3000); }
function showError(message) { $('formError').textContent=message; }
async function request(url, options={}) {
  const response = await fetch(url, {headers:{'Content-Type':'application/json'}, ...options});
  const result = await response.json().catch(()=>({message:'Unexpected server response.'}));
  if (!response.ok) throw new Error(result.errors?.join(' ') || result.message || 'Request failed.');
  return result;
}

async function loadStudents() {
  const search = $('searchInput').value.trim();
  const status = $('statusFilter').value;
  const params = new URLSearchParams(); if(search) params.set('search',search); if(status) params.set('status',status);
  $('studentRows').innerHTML='<tr><td colspan="6" class="loading-cell">Loading student records...</td></tr>';
  try {
    const result=await request(`${API}?${params.toString()}`);
    const students=result.data;
    $('studentRows').innerHTML = students.length ? students.map(student => `
      <tr><td><div class="student-cell"><div class="student-avatar">${escapeHTML(initials(student.full_name))}</div><div><div class="student-name">${escapeHTML(student.full_name)}</div><div class="student-email">${escapeHTML(student.email)}</div></div></div></td>
      <td>${escapeHTML(student.course)}</td><td>${escapeHTML(student.department)}</td><td>Year ${student.year_of_study}</td>
      <td><span class="status ${student.status==='Active'?'status-active':'status-inactive'}">${escapeHTML(student.status)}</span></td>
      <td><div class="row-actions"><button class="icon-btn" title="Edit student" aria-label="Edit student" data-action="edit" data-id="${student.id}">✎</button><button class="icon-btn delete" title="Delete student" aria-label="Delete student" data-action="delete" data-id="${student.id}">⌫</button></div></td></tr>`).join('') : '<tr><td colspan="6" class="empty-cell">No students found. Add a student to get started.</td></tr>';
    $('resultCount').textContent=`Showing ${students.length} student${students.length===1?'':'s'}`;
    $('sideCount').textContent=result.count;
    updateStats();
  } catch(error) { $('studentRows').innerHTML=`<tr><td colspan="6" class="empty-cell">${escapeHTML(error.message)}<br><br>Make sure the server and MySQL database are running.</td></tr>`; }
}
async function updateStats() {
  try {
    const result=await request(API); const all=result.data;
    $('totalCount').textContent=all.length;
    $('activeCount').textContent=all.filter(s=>s.status==='Active').length;
    $('inactiveCount').textContent=all.filter(s=>s.status==='Inactive').length;
    $('departmentCount').textContent=new Set(all.map(s=>s.department.toLowerCase())).size;
    $('sideCount').textContent=all.length;
  } catch { ['totalCount','activeCount','inactiveCount','departmentCount'].forEach(id=>$(id).textContent='—'); }
}
function openModal(student=null) {
  $('studentForm').reset(); $('formError').textContent=''; $('studentId').value=student?.id || '';
  $('modalTitle').textContent=student?'Edit student':'Add a student'; $('saveBtn').textContent=student?'Update student ↗':'Save student ↗';
  if(student) for(const key of ['full_name','email','phone','course','year_of_study','department','status']) $(key).value=student[key] ?? '';
  $('studentModal').classList.add('show'); $('studentModal').setAttribute('aria-hidden','false'); setTimeout(()=>$('full_name').focus(),100);
}
function closeModal() { $('studentModal').classList.remove('show'); $('studentModal').setAttribute('aria-hidden','true'); }
async function editStudent(id) { try { const result=await request(`${API}/${id}`); openModal(result.data); } catch(error) { notify(error.message,true); } }
async function deleteStudent(id,name) { if(!confirm(`Delete ${name}'s student record? This action cannot be undone.`)) return; try { const result=await request(`${API}/${id}`,{method:'DELETE'}); notify(result.message); loadStudents(); } catch(error) { notify(error.message,true); } }

['addTopBtn','addPanelBtn','bannerAddBtn'].forEach(id=>$(id).addEventListener('click',()=>openModal()));
$('closeModal').addEventListener('click',closeModal); $('cancelModal').addEventListener('click',closeModal);
$('studentModal').addEventListener('click',event=>{if(event.target===$('studentModal'))closeModal();});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeModal();});
$('refreshBtn').addEventListener('click',loadStudents); $('statusFilter').addEventListener('change',loadStudents);
$('studentRows').addEventListener('click', event=>{ const button=event.target.closest('button[data-action]'); if(!button)return; const id=Number(button.dataset.id); if(button.dataset.action==='edit')editStudent(id); else { const name=button.closest('tr')?.querySelector('.student-name')?.textContent || 'this student'; deleteStudent(id,name); } });
let searchTimer; $('searchInput').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(loadStudents,250);});
$('studentForm').addEventListener('submit',async event=>{
  event.preventDefault(); showError('');
  const id=$('studentId').value;
  const data={}; for(const key of ['full_name','email','phone','course','year_of_study','department','status']) data[key]=$(key).value.trim();
  data.year_of_study=Number(data.year_of_study);
  try { const result=await request(id?`${API}/${id}`:API,{method:id?'PUT':'POST',body:JSON.stringify(data)}); closeModal(); notify(result.message); loadStudents(); }
  catch(error) { showError(error.message); }
});
$('todayDate').textContent=new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric'}).format(new Date());
loadStudents();
