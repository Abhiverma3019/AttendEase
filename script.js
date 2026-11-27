const TARGET = 75;
const STORAGE_KEY = 'attendease_subjects_v1';
let subjects = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

const subjectForm = document.getElementById('subjectForm');
const subjectList = document.getElementById('subjectList');
const formError = document.getElementById('formError');

function saveSubjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
}

function percentage(attended, total) {
  return total === 0 ? 0 : Math.floor((attended / total) * 1000) / 10;
}

function renderOverall() {
  const attended = subjects.reduce((sum, item) => sum + item.attended, 0);
  const total = subjects.reduce((sum, item) => sum + item.total, 0);
  const percent = percentage(attended, total);
  document.getElementById('overallPercent').textContent = `${percent}%`;
  document.getElementById('overallBar').style.width = `${Math.min(percent, 100)}%`;
  document.getElementById('overallText').textContent = total
    ? `${attended} of ${total} classes attended across ${subjects.length} subject(s).`
    : 'Add a subject to get started.';
  const status = document.getElementById('overallStatus');
  status.className = 'status';
  if (!total) status.textContent = 'No data yet';
  else if (percent >= TARGET) { status.textContent = 'On track · 75% or above'; status.classList.add('good'); }
  else { status.textContent = 'Below 75% target'; status.classList.add('low'); }
}

function renderSubjects() {
  if (!subjects.length) {
    subjectList.innerHTML = '<p class="empty muted">No subjects added yet. Use the form above to add your first subject.</p>';
    return;
  }
  subjectList.innerHTML = subjects.map(item => {
    const percent = percentage(item.attended, item.total);
    const needed = item.total === 0 || percent >= TARGET
      ? 0
      : Math.ceil((TARGET * item.total - 100 * item.attended) / (100 - TARGET));
    const statusText = item.total === 0 ? 'Mark attendance to calculate your percentage.'
      : percent >= TARGET ? 'You are meeting the 75% target.'
      : `Attend the next ${needed} class(es) to reach 75%, if you attend all of them.`;
    return `<article class="subject-card">
      <div class="subject-top"><div><h3>${escapeHTML(item.name)}</h3><div class="subject-meta">${item.attended} attended · ${item.total} total</div></div><div class="percent">${percent}%</div></div>
      <div class="progress"><div style="width:${Math.min(percent, 100)}%"></div></div>
      <p class="subject-advice">${statusText}</p>
      <div class="subject-actions">
        <button class="small-button" data-action="present" data-id="${item.id}">＋ Present</button>
        <button class="small-button" data-action="absent" data-id="${item.id}">＋ Absent</button>
        <button class="small-button delete" data-action="delete" data-id="${item.id}">Delete</button>
      </div>
    </article>`;
  }).join('');
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function render() {
  renderOverall();
  renderSubjects();
}

subjectForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('subjectName').value.trim();
  const attended = Number(document.getElementById('attended').value);
  const total = Number(document.getElementById('total').value);
  if (!name) { formError.textContent = 'Please enter a subject name.'; return; }
  if (!Number.isInteger(attended) || !Number.isInteger(total) || attended < 0 || total < 0 || attended > total) {
    formError.textContent = 'Enter valid whole numbers. Attended classes cannot exceed total classes.';
    return;
  }
  if (subjects.some(item => item.name.toLowerCase() === name.toLowerCase())) {
    formError.textContent = 'This subject already exists.'; return;
  }
  subjects.push({id: Date.now().toString(), name, attended, total});
  saveSubjects();
  subjectForm.reset();
  document.getElementById('attended').value = 0;
  document.getElementById('total').value = 0;
  formError.textContent = '';
  render();
});

subjectList.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const item = subjects.find(subject => subject.id === button.dataset.id);
  if (!item) return;
  if (button.dataset.action === 'present') { item.attended++; item.total++; }
  if (button.dataset.action === 'absent') { item.total++; }
  if (button.dataset.action === 'delete') subjects = subjects.filter(subject => subject.id !== item.id);
  saveSubjects();
  render();
});

render();
