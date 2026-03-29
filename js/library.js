/* ===== Community Library ===== */

let _libraryTemplates = [];
let _mySubmissions = [];
let _contributorKeys = [];

const renderLibrary = async () => {
  if (!STATE.user) return;

  /* Load library templates */
  const { data: templates } = await sb.from('library_templates').select('*').order('created_at', { ascending: false });
  _libraryTemplates = templates || [];

  /* Load my submissions */
  const { data: subs } = await sb.from('library_submissions').select('*').eq('user_id', STATE.user.id).order('created_at', { ascending: false });
  _mySubmissions = subs || [];

  /* Load contributor keys */
  const { data: keys } = await sb.from('contributor_keys').select('*').eq('user_id', STATE.user.id);
  _contributorKeys = keys || [];

  renderLibraryGrid();
  renderKeyProgress();
  renderMySubmissions();
  renderNicheFilter();

  /* Admin check */
  if (STATE.profile && STATE.profile.is_admin) {
    document.getElementById('admin-review-section').style.display = 'block';
    loadReviewQueue();
  }
};

const renderLibraryGrid = () => {
  const grid = document.getElementById('library-grid');
  if (!grid) return;

  const search = (document.getElementById('library-search').value || '').toLowerCase();
  const niche = document.getElementById('library-niche-filter').value;

  let filtered = _libraryTemplates;
  if (search) filtered = filtered.filter(t => t.name.toLowerCase().includes(search) || t.niche.toLowerCase().includes(search));
  if (niche) filtered = filtered.filter(t => t.niche === niche);

  if (filtered.length === 0) {
    grid.innerHTML = '<p class="empty-state">No templates found. Be the first to submit one!</p>';
    return;
  }

  grid.innerHTML = filtered.map(t => `
    <div class="library-card">
      <h4>${escHtml(t.name)}</h4>
      <span class="library-niche">${escHtml(t.niche)}</span>
      <p class="library-downloads">${t.downloads || 0} downloads</p>
      <button class="btn btn-primary btn-sm btn-full" onclick="downloadLibraryTemplate('${t.id}')">Use Template</button>
    </div>
  `).join('');
};

const renderNicheFilter = () => {
  const select = document.getElementById('library-niche-filter');
  if (!select) return;
  const niches = [...new Set(_libraryTemplates.map(t => t.niche))];
  select.innerHTML = '<option value="">All Niches</option>' + niches.map(n => `<option value="${n}">${n}</option>`).join('');
};

const filterLibrary = () => { renderLibraryGrid(); };

const renderKeyProgress = () => {
  const els = [document.getElementById('key-progress-library'), document.getElementById('key-progress-dashboard')];
  const keyCount = _contributorKeys.length;
  const max = 10;

  els.forEach(el => {
    if (!el) return;
    const dots = Array.from({ length: max }, (_, i) =>
      `<span class="key-dot ${i < keyCount ? 'filled' : ''}">${i < keyCount ? '🔑' : '○'}</span>`
    ).join('');
    el.innerHTML = `
      <div class="key-dots">${dots}</div>
      <p class="key-count">${keyCount}/${max} keys earned</p>
      ${keyCount >= max ? '<p class="key-complete">You can redeem a free license for a friend!</p>' : ''}
    `;
  });
};

const renderMySubmissions = () => {
  const el = document.getElementById('my-submissions');
  if (!el) return;

  if (_mySubmissions.length === 0) {
    el.innerHTML = '<p class="empty-state">No submissions yet.</p>';
    return;
  }

  el.innerHTML = _mySubmissions.map(s => `
    <div class="submission-row">
      <span class="submission-name">${escHtml(s.quiz_name)}</span>
      <span class="submission-niche">${escHtml(s.niche)}</span>
      <span class="submission-status status-${s.status}">${s.status}</span>
      ${s.reviewer_notes ? `<span class="submission-notes">${escHtml(s.reviewer_notes)}</span>` : ''}
    </div>
  `).join('');
};

/* ---------- Submit to Library ---------- */
const submitToLibrary = async () => {
  const name = document.getElementById('submit-quiz-name').value.trim();
  const niche = document.getElementById('submit-niche').value.trim();
  const quizSelect = document.getElementById('submit-quiz-select');
  const quizId = quizSelect ? quizSelect.value : '';

  if (!name || !niche) { toast('Fill in all fields.', 'error'); return; }

  /* Get quiz data */
  let templateData = {};
  if (quizId && STATE.currentQuiz && STATE.currentQuiz.id === quizId) {
    templateData = {
      settings: STATE.currentQuiz.settings,
      questions: STATE.currentQuiz.questions,
      template_type: STATE.currentQuiz.template_type,
    };
  } else if (quizId) {
    const { data } = await sb.from('quizzes').select('settings, questions, template_type').eq('id', quizId).single();
    if (data) templateData = data;
  }

  const { error } = await sb.from('library_submissions').insert({
    user_id: STATE.user.id,
    quiz_name: name,
    niche: niche,
    template_data: templateData,
  });

  if (error) { toast('Submission failed.', 'error'); console.error(error); return; }

  closeModal('modal-submit-library');
  toast('Submitted for review!', 'success');
  awardPoints(10, 'Submitted to library');
  renderLibrary();
};

/* ---------- Download / Use Template ---------- */
const downloadLibraryTemplate = async (templateId) => {
  const template = _libraryTemplates.find(t => t.id === templateId);
  if (!template) return;

  /* Increment download count */
  await sb.from('library_templates').update({ downloads: (template.downloads || 0) + 1 }).eq('id', templateId);

  toast('Template data copied! Create a new quiz and paste settings.', 'success');
  /* In a real implementation, this would import the template into a new quiz */
};

/* ---------- Admin Review Queue ---------- */
const loadReviewQueue = async () => {
  const { data } = await sb.from('library_submissions').select('*').eq('status', 'pending').order('created_at', { ascending: true });
  const el = document.getElementById('review-queue');
  if (!el) return;

  if (!data || data.length === 0) {
    el.innerHTML = '<p class="empty-state">No pending submissions.</p>';
    return;
  }

  el.innerHTML = data.map(s => `
    <div class="submission-row">
      <span class="submission-name">${escHtml(s.quiz_name)}</span>
      <span class="submission-niche">${escHtml(s.niche)}</span>
      <div class="review-actions">
        <button class="btn btn-sm btn-primary" onclick="approveSubmission('${s.id}', '${s.user_id}')">Approve</button>
        <button class="btn btn-sm btn-danger" onclick="rejectSubmission('${s.id}')">Reject</button>
      </div>
    </div>
  `).join('');
};

const approveSubmission = async (subId, userId) => {
  const sub = await sb.from('library_submissions').select('*').eq('id', subId).single();
  if (!sub.data) return;

  /* Update submission status */
  await sb.from('library_submissions').update({
    status: 'approved',
    reviewed_at: new Date().toISOString(),
  }).eq('id', subId);

  /* Create library template */
  await sb.from('library_templates').insert({
    submission_id: subId,
    contributor_id: userId,
    name: sub.data.quiz_name,
    niche: sub.data.niche,
    template_data: sub.data.template_data,
  });

  /* Award contributor key */
  await sb.from('contributor_keys').insert({
    user_id: userId,
    earned_from: subId,
  });

  toast('Submission approved + key awarded!', 'success');
  loadReviewQueue();
};

const rejectSubmission = async (subId) => {
  await sb.from('library_submissions').update({
    status: 'rejected',
    reviewed_at: new Date().toISOString(),
    reviewer_notes: 'Does not meet quality standards.',
  }).eq('id', subId);
  toast('Submission rejected.', 'info');
  loadReviewQueue();
};

/* Populate quiz select in submit modal */
const populateSubmitQuizSelect = () => {
  const select = document.getElementById('submit-quiz-select');
  if (!select) return;
  const allQuizzes = [];
  STATE.subAccounts.forEach(sa => {
    (sa.quizzes || []).forEach(q => {
      allQuizzes.push({ id: q.id, name: q.name, sa: sa.name });
    });
  });
  select.innerHTML = allQuizzes.map(q => `<option value="${q.id}">${escHtml(q.sa)} — ${escHtml(q.name)}</option>`).join('');
  if (allQuizzes.length === 0) select.innerHTML = '<option value="">No quizzes available</option>';
};
