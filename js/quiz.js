/* ===== Quiz Builder — Workspace, Question Cards, Settings ===== */

let _selectedTemplate = 'realtor';
let _selectedStyleMode = 'brand';

/* ---------- Template Picker ---------- */
const renderTemplatePicker = () => {
  const el = document.getElementById('template-picker');
  if (!el) return;
  const templates = getTemplateList();
  el.innerHTML = templates.map(t => `
    <div class="template-card ${t.key === _selectedTemplate ? 'selected' : ''}" onclick="pickTemplate('${t.key}')">
      <h5>${t.name}</h5>
      <p>${t.description}</p>
      <span class="template-count">${t.questionCount} questions</span>
    </div>
  `).join('');
};

const pickTemplate = (key) => {
  _selectedTemplate = key;
  renderTemplatePicker();
};

const selectStyleMode = (mode) => {
  _selectedStyleMode = mode;
  document.querySelectorAll('.style-option').forEach(el => el.classList.remove('active'));
  document.querySelector(`[data-style="${mode}"]`).classList.add('active');
};

/* ---------- Add Quiz From Template ---------- */
const addQuizFromTemplate = async () => {
  const saSelect = document.getElementById('add-quiz-sa-select');
  const saId = saSelect.value;
  if (!saId) { toast('Select a sub-account.', 'error'); return; }

  const name = document.getElementById('add-quiz-name').value.trim();
  if (!name) { toast('Enter a quiz name.', 'error'); return; }

  const template = TEMPLATES[_selectedTemplate];
  if (!template) { toast('Select a template.', 'error'); return; }

  const { data, error } = await sb.from('quizzes').insert({
    sub_account_id: saId,
    user_id: STATE.user.id,
    name: name,
    template_type: _selectedTemplate,
    style_mode: _selectedStyleMode,
    skin_id: 'default',
    settings: { ...template.defaultSettings },
    questions: template.questions.map((q, i) => ({ ...q, id: 'q_' + i })),
    generated_codes: {},
    loader_code: '',
  }).select().single();

  if (error) { toast('Failed to create quiz.', 'error'); console.error(error); return; }

  /* Add to local state */
  const sa = STATE.subAccounts.find(s => s.id === saId);
  if (sa) {
    sa.quizzes = sa.quizzes || [];
    sa.quizzes.push({ id: data.id, name: data.name, template_type: data.template_type, style_mode: data.style_mode, skin_id: data.skin_id });
  }

  closeModal('modal-add-quiz');
  document.getElementById('add-quiz-name').value = '';
  renderSidebar();
  renderDashboardStats();

  /* Open the quiz */
  await selectQuiz(saId, data.id);
  toast('Quiz created!', 'success');
  awardPoints(15, 'Created quiz');
};

/* ---------- Populate SA Select in Add Quiz Modal ---------- */
const populateAddQuizSaSelect = () => {
  const select = document.getElementById('add-quiz-sa-select');
  if (!select) return;
  select.innerHTML = STATE.subAccounts.map(sa =>
    `<option value="${sa.id}" ${sa.id === STATE.currentSaId ? 'selected' : ''}>${escHtml(sa.name)}</option>`
  ).join('');
  if (STATE.subAccounts.length === 0) {
    select.innerHTML = '<option value="">No sub-accounts — create one first</option>';
  }
};

/* ---------- Render Quiz Workspace ---------- */
const renderQuizWorkspace = () => {
  if (!STATE.currentQuiz) return;

  document.getElementById('quiz-empty').style.display = 'none';
  document.getElementById('quiz-workspace').style.display = 'block';
  document.getElementById('quiz-name-display').textContent = STATE.currentQuiz.name;

  /* Fill settings */
  const s = STATE.currentQuiz.settings || {};
  document.getElementById('qs-agent-photo').value = s.agent_photo || '';
  document.getElementById('qs-agent-name').value = s.agent_name || '';
  document.getElementById('qs-agent-title').value = s.agent_title || '';
  document.getElementById('qs-brokerage').value = s.brokerage || '';
  document.getElementById('qs-logo').value = s.logo_url || '';

  const setColor = (id, hexId, val) => {
    document.getElementById(id).value = val;
    document.getElementById(hexId).value = val;
  };
  setColor('qs-color1', 'qs-color1-hex', s.color_primary || '#00e5ff');
  setColor('qs-color2', 'qs-color2-hex', s.color_secondary || '#1a1a2e');
  setColor('qs-color3', 'qs-color3-hex', s.color_accent || '#ff6b35');
  setColor('qs-color4', 'qs-color4-hex', s.color_bg || '#0a0f1a');

  document.getElementById('qs-terms-url').value = s.terms_url || '';
  document.getElementById('qs-privacy-url').value = s.privacy_url || '';
  document.getElementById('qs-terms-selector').value = s.terms_selector || '';

  renderQuestionCards();

  /* Loader code */
  const loaderSection = document.getElementById('loader-code-section');
  if (STATE.currentQuiz.loader_code) {
    loaderSection.style.display = 'block';
    document.getElementById('loader-code-output').value = STATE.currentQuiz.loader_code;
  } else {
    loaderSection.style.display = 'none';
  }
};

/* ---------- Settings Update ---------- */
const updateSetting = (key, value) => {
  if (!STATE.currentQuiz) return;
  STATE.currentQuiz.settings[key] = value;
  markDirty();
};

/* ---------- Question Cards ---------- */
const renderQuestionCards = () => {
  const container = document.getElementById('question-cards');
  if (!container || !STATE.currentQuiz) return;

  const questions = STATE.currentQuiz.questions || [];

  if (questions.length === 0) {
    container.innerHTML = `
      <div class="card" style="text-align:center; padding:2rem;">
        <p>No questions yet.</p>
        <button class="btn btn-primary" onclick="addQuestion()">+ Add Question</button>
      </div>`;
    return;
  }

  container.innerHTML = questions.map((q, i) => {
    const hasSelector = q.ghl_selector && q.ghl_selector.trim();
    const hasCode = STATE.currentQuiz.generated_codes && STATE.currentQuiz.generated_codes['q' + i];
    const statusClass = hasCode ? 'green' : (hasSelector ? 'amber' : 'red');
    const statusLabel = hasCode ? 'Generated' : (hasSelector ? 'Ready' : 'Needs Selector');

    return `
    <div class="question-card" id="qcard-${i}">
      <div class="question-card-header" onclick="toggleQuestionCard(${i})">
        <div class="question-card-left">
          <span class="question-num">Q${i + 1}</span>
          <span class="question-type-badge">${q.type}</span>
          <span class="question-title-text">${escHtml(q.title)}</span>
        </div>
        <div class="question-card-right">
          <span class="status-dot ${statusClass}"></span>
          <span class="status-label">${statusLabel}</span>
          <span class="accordion-arrow">▼</span>
        </div>
      </div>
      <div class="question-card-body" id="qbody-${i}">
        ${renderQuestionEditor(q, i)}
        <div class="question-actions">
          <button class="btn btn-accent btn-sm" onclick="compileAndSave(${i})">⚡ Generate Code</button>
          <button class="btn btn-ghost btn-sm" onclick="moveQuestionUp(${i})" ${i === 0 ? 'disabled' : ''}>↑ Up</button>
          <button class="btn btn-ghost btn-sm" onclick="moveQuestionDown(${i})" ${i === questions.length - 1 ? 'disabled' : ''}>↓ Down</button>
          <button class="btn btn-danger btn-sm" onclick="removeQuestion(${i})">Remove</button>
        </div>
        ${renderCodeOutput(i)}
      </div>
    </div>`;
  }).join('') + `
    <div style="text-align:center; margin-top:1rem;">
      <button class="btn btn-ghost" onclick="addQuestion()">+ Add Question</button>
    </div>`;
};

const toggleQuestionCard = (index) => {
  const body = document.getElementById('qbody-' + index);
  if (body) body.classList.toggle('active');
};

/* ---------- Question Editor per Type ---------- */
const renderQuestionEditor = (q, i) => {
  let html = `
    <div class="setting-group">
      <label>Question Title</label>
      <input type="text" value="${escHtml(q.title)}" onchange="updateQuestion(${i}, 'title', this.value)">
    </div>
    <div class="setting-group">
      <label>Subtitle</label>
      <input type="text" value="${escHtml(q.subtitle || '')}" onchange="updateQuestion(${i}, 'subtitle', this.value)">
    </div>
    <div class="setting-group">
      <label>Question Type</label>
      <select onchange="changeQuestionType(${i}, this.value)">
        ${Object.keys(QUESTION_TYPES).map(t => `<option value="${t}" ${q.type === t ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
    </div>
    <div class="setting-group">
      <label>GHL Field Selector</label>
      <input type="text" value="${escHtml(q.ghl_selector || '')}" placeholder="#field_id" onchange="updateQuestion(${i}, 'ghl_selector', this.value)">
    </div>`;

  /* Options editor (for types with options) */
  if (['EXPERT_CARD', 'IMAGE_2X2', 'RANKED_3X2', 'RANKED_3X3'].includes(q.type)) {
    html += `<div class="setting-group">
      <label>Options (one per line)</label>
      <textarea class="option-textarea" onchange="updateOptions(${i}, this.value)">${(q.options || []).join('\n')}</textarea>
    </div>`;
  }

  /* Image URLs for IMAGE_2X2 */
  if (q.type === 'IMAGE_2X2' && q.config) {
    const images = q.config.images || ['', '', '', ''];
    html += `<div class="setting-group">
      <label>Image URLs (one per option)</label>
      ${images.map((img, j) => `<input type="text" value="${escHtml(img)}" placeholder="Image URL for option ${j + 1}" onchange="updateOptionImage(${i}, ${j}, this.value)" style="margin-bottom:0.25rem;">`).join('')}
    </div>`;
  }

  /* Number config */
  if (q.type === 'NUMBER' && q.config) {
    html += `
      <div class="settings-grid">
        <div class="setting-group">
          <label>Prefix</label>
          <input type="text" value="${escHtml(q.config.prefix || '')}" onchange="updateQuestionConfig(${i}, 'prefix', this.value)">
        </div>
        <div class="setting-group">
          <label>Placeholder</label>
          <input type="text" value="${escHtml(q.config.placeholder || '')}" onchange="updateQuestionConfig(${i}, 'placeholder', this.value)">
        </div>
      </div>`;
  }

  /* Lead Capture fields */
  if (q.type === 'LEAD_CAPTURE' && q.config) {
    const fields = q.config.fields || ['first_name', 'email', 'phone'];
    html += `<div class="setting-group">
      <label>Fields (one per line: first_name, last_name, email, phone)</label>
      <textarea class="option-textarea" onchange="updateLeadFields(${i}, this.value)">${fields.join('\n')}</textarea>
    </div>`;
  }

  return html;
};

/* ---------- Code Output for Question ---------- */
const renderCodeOutput = (i) => {
  const codes = STATE.currentQuiz.generated_codes || {};
  const code = codes['q' + i];
  if (!code) return '';
  return `
    <div class="code-output">
      <div class="code-output-header">
        <span>Generated Code — Q${i + 1}</span>
        <div>
          <button class="btn btn-sm btn-ghost" onclick="copyToClipboard(STATE.currentQuiz.generated_codes['q${i}'], 'Q${i + 1} code')">📋 Copy</button>
          <button class="btn btn-sm btn-ghost" onclick="togglePreview('preview-q${i}')">👁 Preview</button>
        </div>
      </div>
      <textarea class="code-textarea" readonly>${escHtml(code)}</textarea>
      <div class="preview-container" id="preview-q${i}">
        <div class="preview-toolbar">
          <button class="preview-vp-btn active" data-vp="desktop" onclick="setPreviewViewport('preview-q${i}','desktop')">Desktop</button>
          <button class="preview-vp-btn" data-vp="mobile" onclick="setPreviewViewport('preview-q${i}','mobile')">Mobile</button>
        </div>
        <iframe srcdoc="${escHtml(code)}" sandbox="allow-scripts"></iframe>
      </div>
    </div>`;
};

/* ---------- Question CRUD ---------- */
const updateQuestion = (i, key, value) => {
  if (!STATE.currentQuiz) return;
  STATE.currentQuiz.questions[i][key] = value;
  markDirty();
};

const updateOptions = (i, text) => {
  if (!STATE.currentQuiz) return;
  STATE.currentQuiz.questions[i].options = text.split('\n').filter(o => o.trim());
  markDirty();
};

const updateOptionImage = (i, j, url) => {
  if (!STATE.currentQuiz) return;
  if (!STATE.currentQuiz.questions[i].config) STATE.currentQuiz.questions[i].config = {};
  if (!STATE.currentQuiz.questions[i].config.images) STATE.currentQuiz.questions[i].config.images = [];
  STATE.currentQuiz.questions[i].config.images[j] = url;
  markDirty();
};

const updateQuestionConfig = (i, key, value) => {
  if (!STATE.currentQuiz) return;
  if (!STATE.currentQuiz.questions[i].config) STATE.currentQuiz.questions[i].config = {};
  STATE.currentQuiz.questions[i].config[key] = value;
  markDirty();
};

const updateLeadFields = (i, text) => {
  if (!STATE.currentQuiz) return;
  if (!STATE.currentQuiz.questions[i].config) STATE.currentQuiz.questions[i].config = {};
  STATE.currentQuiz.questions[i].config.fields = text.split('\n').filter(f => f.trim());
  markDirty();
};

const changeQuestionType = (i, type) => {
  if (!STATE.currentQuiz) return;
  STATE.currentQuiz.questions[i].type = type;
  if (['EXPERT_CARD', 'IMAGE_2X2', 'RANKED_3X2', 'RANKED_3X3'].includes(type) && !STATE.currentQuiz.questions[i].options) {
    STATE.currentQuiz.questions[i].options = ['Option 1', 'Option 2'];
  }
  markDirty();
  renderQuestionCards();
};

const addQuestion = () => {
  if (!STATE.currentQuiz) return;
  STATE.currentQuiz.questions.push({
    id: 'q_' + STATE.currentQuiz.questions.length,
    type: 'EXPERT_CARD',
    title: 'New Question',
    subtitle: '',
    options: ['Option 1', 'Option 2', 'Option 3'],
    ghl_selector: '',
    config: {},
  });
  markDirty();
  renderQuestionCards();
};

const removeQuestion = (i) => {
  if (!STATE.currentQuiz) return;
  STATE.currentQuiz.questions.splice(i, 1);
  /* Clean up generated code */
  if (STATE.currentQuiz.generated_codes) {
    delete STATE.currentQuiz.generated_codes['q' + i];
    /* Re-index codes after removal */
    const newCodes = {};
    STATE.currentQuiz.questions.forEach((q, idx) => {
      const oldKey = 'q' + (idx >= i ? idx + 1 : idx);
      if (STATE.currentQuiz.generated_codes[oldKey]) {
        newCodes['q' + idx] = STATE.currentQuiz.generated_codes[oldKey];
      }
    });
    STATE.currentQuiz.generated_codes = newCodes;
  }
  markDirty();
  renderQuestionCards();
};

const moveQuestionUp = (i) => {
  if (i <= 0 || !STATE.currentQuiz) return;
  const q = STATE.currentQuiz.questions;
  [q[i - 1], q[i]] = [q[i], q[i - 1]];
  markDirty();
  renderQuestionCards();
};

const moveQuestionDown = (i) => {
  if (!STATE.currentQuiz) return;
  const q = STATE.currentQuiz.questions;
  if (i >= q.length - 1) return;
  [q[i], q[i + 1]] = [q[i + 1], q[i]];
  markDirty();
  renderQuestionCards();
};

/* ---------- Rename / Delete Quiz ---------- */
const renameQuiz = async () => {
  const name = document.getElementById('quiz-rename-input').value.trim();
  if (!name) { toast('Enter a name.', 'error'); return; }

  const { error } = await sb.from('quizzes').update({ name }).eq('id', STATE.currentQuiz.id);
  if (error) { toast('Rename failed.', 'error'); return; }

  STATE.currentQuiz.name = name;
  document.getElementById('quiz-name-display').textContent = name;

  /* Update sidebar */
  const sa = STATE.subAccounts.find(s => s.id === STATE.currentSaId);
  if (sa) {
    const q = sa.quizzes.find(q => q.id === STATE.currentQuiz.id);
    if (q) q.name = name;
  }
  renderSidebar();
  closeModal('modal-rename-quiz');
  toast('Quiz renamed!', 'success');
};

const confirmDeleteQuiz = () => {
  if (!STATE.currentQuiz) return;
  document.getElementById('confirm-delete-title').textContent = 'Delete Quiz';
  document.getElementById('confirm-delete-msg').textContent = 'This will permanently delete this quiz and all its generated codes. Continue?';
  document.getElementById('confirm-delete-btn').onclick = () => {
    deleteQuiz();
    closeModal('modal-confirm-delete');
  };
  openModal('modal-confirm-delete');
};

const deleteQuiz = async () => {
  if (!STATE.currentQuiz) return;
  const quizId = STATE.currentQuiz.id;
  const saId = STATE.currentSaId;

  const { error } = await sb.from('quizzes').delete().eq('id', quizId);
  if (error) { toast('Delete failed.', 'error'); return; }

  /* Remove from local state */
  const sa = STATE.subAccounts.find(s => s.id === saId);
  if (sa) {
    sa.quizzes = sa.quizzes.filter(q => q.id !== quizId);
  }
  STATE.currentQuizId = null;
  STATE.currentQuiz = null;

  renderSidebar();
  renderDashboardStats();
  document.getElementById('quiz-workspace').style.display = 'none';
  document.getElementById('quiz-empty').style.display = 'block';
  toast('Quiz deleted.', 'success');
};

/* ---------- Generate All Codes ---------- */
const generateAllCodes = async () => {
  if (!STATE.currentQuiz) return;
  const questions = STATE.currentQuiz.questions || [];

  let count = 0;
  for (let i = 0; i < questions.length; i++) {
    const code = compileQuestion(i);
    if (code) {
      STATE.currentQuiz.generated_codes['q' + i] = code;
      count++;
    }
  }

  /* Loader code */
  STATE.currentQuiz.loader_code = compileLoaderCode();

  markDirty();
  await manualSave();
  renderQuestionCards();

  /* Show loader section */
  const loaderSection = document.getElementById('loader-code-section');
  loaderSection.style.display = 'block';
  document.getElementById('loader-code-output').value = STATE.currentQuiz.loader_code;

  toast(`Generated ${count} codes + loader!`, 'success');
  awardPoints(5, 'Generated all codes');
};

const compileAndSave = async (qIndex) => {
  if (!STATE.currentQuiz) return;
  const code = compileQuestion(qIndex);
  if (!code) { toast('Missing GHL selector for this question.', 'error'); return; }

  STATE.currentQuiz.generated_codes['q' + qIndex] = code;
  markDirty();
  renderQuestionCards();
  toast(`Q${qIndex + 1} code generated!`, 'success');
};

/* Hook: open add-quiz modal populates SA select + template picker */
const _origOpenModal = openModal;
const openModalHooked = (id) => {
  if (id === 'modal-add-quiz') {
    populateAddQuizSaSelect();
    renderTemplatePicker();
  }
  if (id === 'modal-rename-quiz' && STATE.currentQuiz) {
    document.getElementById('quiz-rename-input').value = STATE.currentQuiz.name;
  }
  if (id === 'modal-settings' && STATE.profile) {
    document.getElementById('settings-display-name').value = STATE.profile.display_name || '';
    document.getElementById('settings-email').value = STATE.profile.email || '';
  }
  if (id === 'modal-manage-license' && STATE.profile) {
    document.getElementById('license-key-input').value = STATE.profile.license_key || '';
    document.getElementById('license-status').textContent = STATE.profile.license_active ? 'License Active' : 'License Inactive';
  }
  _origOpenModal(id);
};
/* Replace openModal globally */
window.openModal = openModalHooked;
