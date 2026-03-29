/* ===== Sub-Account CRUD ===== */

const createSubAccount = async () => {
  const name = document.getElementById('sa-name-input').value.trim();
  if (!name) { toast('Enter a sub-account name.', 'error'); return; }

  const ghlId = document.getElementById('sa-ghl-id-input').value.trim();

  const { data, error } = await sb.from('sub_accounts').insert({
    user_id: STATE.user.id,
    name: name,
    ghl_identifier: ghlId || null,
  }).select().single();

  if (error) { toast('Failed to create sub-account.', 'error'); console.error(error); return; }

  data.quizzes = [];
  STATE.subAccounts.push(data);
  renderSidebar();
  renderDashboardStats();
  closeModal('modal-add-sa');
  document.getElementById('sa-name-input').value = '';
  document.getElementById('sa-ghl-id-input').value = '';
  toast('Sub-account created!', 'success');
  awardPoints(10, 'Created sub-account');
};

const selectSa = (saId) => {
  STATE.currentSaId = saId;
  STATE.currentQuizId = null;
  STATE.currentQuiz = null;
  renderSidebar();
  showTab('quiz');
  document.getElementById('quiz-workspace').style.display = 'none';
  document.getElementById('quiz-empty').style.display = 'block';
};

const selectQuiz = async (saId, quizId) => {
  STATE.currentSaId = saId;
  const quiz = await loadQuiz(saId, quizId);
  if (!quiz) return;
  renderSidebar();
  showTab('quiz');
  renderQuizWorkspace();
};

const openRenameSaModal = () => {
  if (!STATE.currentSaId) { toast('Select a sub-account first.', 'error'); return; }
  const sa = STATE.subAccounts.find(s => s.id === STATE.currentSaId);
  if (!sa) return;
  document.getElementById('sa-rename-input').value = sa.name;
  openModal('modal-rename-sa');
};

const renameSubAccount = async () => {
  const newName = document.getElementById('sa-rename-input').value.trim();
  if (!newName) { toast('Enter a name.', 'error'); return; }

  const { error } = await sb.from('sub_accounts').update({ name: newName }).eq('id', STATE.currentSaId);
  if (error) { toast('Rename failed.', 'error'); return; }

  const sa = STATE.subAccounts.find(s => s.id === STATE.currentSaId);
  if (sa) sa.name = newName;
  renderSidebar();
  closeModal('modal-rename-sa');
  toast('Sub-account renamed!', 'success');
};

const deleteSubAccount = async (saId) => {
  const { error } = await sb.from('sub_accounts').delete().eq('id', saId);
  if (error) { toast('Delete failed.', 'error'); return; }

  STATE.subAccounts = STATE.subAccounts.filter(s => s.id !== saId);
  if (STATE.currentSaId === saId) {
    STATE.currentSaId = null;
    STATE.currentQuizId = null;
    STATE.currentQuiz = null;
  }
  renderSidebar();
  renderDashboardStats();
  toast('Sub-account deleted.', 'success');
};

const confirmDeleteSa = () => {
  if (!STATE.currentSaId) { toast('Select a sub-account first.', 'error'); return; }
  document.getElementById('confirm-delete-title').textContent = 'Delete Sub-Account';
  document.getElementById('confirm-delete-msg').textContent = 'This will delete the sub-account and ALL its quizzes. This cannot be undone.';
  document.getElementById('confirm-delete-btn').onclick = () => {
    deleteSubAccount(STATE.currentSaId);
    closeModal('modal-confirm-delete');
  };
  openModal('modal-confirm-delete');
};

/* ---------- Points ---------- */
const awardPoints = async (amount, reason) => {
  if (!STATE.profile) return;
  STATE.profile.points += amount;
  document.getElementById('pts-display').textContent = STATE.profile.points + ' pts';
  ptsToast(amount);

  await sb.from('profiles').update({ points: STATE.profile.points }).eq('id', STATE.user.id);
  await sb.from('points_log').insert({ user_id: STATE.user.id, amount, reason });
};

/* ---------- Settings ---------- */
const saveSettings = async () => {
  const name = document.getElementById('settings-display-name').value.trim();
  if (!name) { toast('Enter a display name.', 'error'); return; }

  const { error } = await sb.from('profiles').update({ display_name: name }).eq('id', STATE.user.id);
  if (error) { toast('Save failed.', 'error'); return; }
  STATE.profile.display_name = name;
  closeModal('modal-settings');
  toast('Settings saved!', 'success');
};

/* ---------- License from screen ---------- */
const saveLicenseFromScreen = async () => {
  const key = document.getElementById('license-key-input-screen').value.trim();
  if (!key) { toast('Enter a license key.', 'error'); return; }

  const { error } = await sb.from('profiles').update({
    license_key: key,
    license_active: true,
  }).eq('id', STATE.user.id);

  if (error) { toast('Failed to save license.', 'error'); return; }
  STATE.profile.license_active = true;
  STATE.profile.license_key = key;
  enterWorkspace();
};

/* ---------- Accordion Toggle (generic) ---------- */
const toggleAccordion = (bodyId) => {
  const body = document.getElementById(bodyId);
  if (body) body.classList.toggle('active');
};

/* ---------- Guide Overlays ---------- */
const closeGuide = (overlayId) => {
  const el = document.getElementById(overlayId);
  if (el) el.classList.remove('active');
};

const openGuide = (overlayId) => {
  const el = document.getElementById(overlayId);
  if (el) el.classList.add('active');
};
