/* ========= UX TESTING (localStorage) ========= */
const KEY = 'uxFeedback';

/* Helper: get & set storage */
function getFeedback(){
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
}
function setFeedback(arr){
  localStorage.setItem(KEY, JSON.stringify(arr));
}

/* Save a form entry */
function saveFeedback(e){
  e.preventDefault();
  const row = {
    p:    document.getElementById('pId').value.trim(),
    task: document.getElementById('task').value,
    ok:   document.getElementById('success').value,
    t:    Number(document.getElementById('time').value),
    err:  Number(document.getElementById('errors').value),
    ease: Number(document.getElementById('ease').value),
    sat:  Number(document.getElementById('sat').value),
    acc:  Number(document.getElementById('acc').value),
    notes:document.getElementById('notes').value.trim()
  };
  if(!row.p){ alert('Please enter a Participant ID (e.g., P1).'); return; }

  const data = getFeedback();
  data.push(row);
  setFeedback(data);
  renderFeedbackTable();
  resetUxForm();
}

/* Render table on feedback.html */
function renderFeedbackTable(){
  const tb = document.querySelector('#uxTable tbody');
  if(!tb) return;
  tb.innerHTML = '';
  const data = getFeedback();
  if(!data.length){
    tb.innerHTML = '<tr><td colspan="9" class="subtle">No entries yet.</td></tr>';
    return;
  }
  for(const r of data){
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(r.p)}</td>
      <td>${escapeHtml(r.task)}</td>
      <td>${escapeHtml(r.ok)}</td>
      <td>${Number(r.t)||0}</td>
      <td>${Number(r.err)||0}</td>
      <td>${Number(r.ease)||0}</td>
      <td>${Number(r.sat)||0}</td>
      <td>${Number(r.acc)||0}</td>
      <td>${escapeHtml(r.notes||'')}</td>`;
    tb.appendChild(tr);
  }
}

/* Simple HTML escape for notes */
function escapeHtml(s){ return (s||'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }

/* Export CSV */
function exportCSV(){
  const rows = getFeedback();
  if(!rows.length){ alert('No data to export.'); return; }
  const headers = ['Participant','Task','Success','Time(s)','Errors','Ease','Satisfaction','Accessibility','Notes'];
  const csv = [headers.join(',')]
    .concat(rows.map(r => [
      r.p, r.task, r.ok, r.t, r.err, r.ease, r.sat, r.acc,
      `"${(r.notes||'').replace(/"/g,'""')}"`
    ].join(',')))
    .join('\n');

  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url  = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'ux-feedback.csv';
  document.body.appendChild(a); a.click();
  URL.revokeObjectURL(url); a.remove();
}

/* Clear all data */
function clearFeedback(){
  if(confirm('Delete all local feedback entries?')){ setFeedback([]); renderFeedbackTable(); }
}

/* Reset form */
function resetUxForm(){
  document.getElementById('uxForm')?.reset();
}

/* Load your mock data quickly (matches your table) */
function loadMockData(){
  const sample = [
    {p:'P1',task:'Update details (wizard)',ok:'Yes', t:40, err:1, ease:4, sat:4, acc:5, notes:'Wizard “Next” button clear'},
    {p:'P2',task:'Login',ok:'Yes', t:55, err:0, ease:5, sat:5, acc:4, notes:'Dashboard icons easy to recognise'},
    {p:'P3',task:'Register for an event',ok:'No',  t:65, err:3, ease:3, sat:3, acc:4, notes:'Didn’t notice Register button'},
    {p:'P4',task:'Update details (wizard)',ok:'Yes', t:50, err:1, ease:4, sat:4, acc:4, notes:'Suggested dark mode'},
    {p:'P5',task:'Login',ok:'Yes', t:38, err:0, ease:5, sat:5, acc:5, notes:'Smooth experience overall'}
  ];
  setFeedback(sample);
  renderFeedbackTable();
}

/* Auto-render on page load (feedback.html) */
document.addEventListener('DOMContentLoaded', renderFeedbackTable);
