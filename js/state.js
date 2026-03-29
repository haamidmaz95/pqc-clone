/* ===== Global State Management ===== */

const STATE = {
  user: null,
  profile: null,
  subAccounts: [],
  currentSaId: null,
  currentQuizId: null,
  currentQuiz: null,
  saving: false,
  dirty: false,
};

let _saveTimer = null;

const markDirty = () => {
  STATE.dirty = true;
  document.getElementById('save-indicator').textContent = 'UNSAVED';
  document.getElementById('save-indicator').classList.add('unsaved');
  if (_saveTimer) clearTimeout(_saveTimer);
  _saveTimer = setTimeout(autoSave, AUTOSAVE_DELAY);
};

const autoSave = async () => {
  if (!STATE.dirty || STATE.saving) return;
  await manualSave();
};

const manualSave = async () => {
  if (STATE.saving) return;
  STATE.saving = true;
  const ind = document.getElementById('save-indicator');
  ind.textContent = 'SAVING...';

  try {
    if (STATE.currentQuiz) {
      const { error } = await sb.from('quizzes').update({
        settings: STATE.currentQuiz.settings,
        questions: STATE.currentQuiz.questions,
        generated_codes: STATE.currentQuiz.generated_codes || {},
        loader_code: STATE.currentQuiz.loader_code || '',
        updated_at: new Date().toISOString(),
      }).eq('id', STATE.currentQuiz.id);
      if (error) throw error;
    }
    STATE.dirty = false;
    ind.textContent = 'SAVED';
    ind.classList.remove('unsaved');
  } catch (e) {
    console.error('Save failed:', e);
    ind.textContent = 'SAVE FAILED';
    toast('Save failed. Try again.', 'error');
  } finally {
    STATE.saving = false;
  }
};

/* Load all sub-accounts + quizzes for current user */
const loadUserData = async () => {
  const { data: subs, error: e1 } = await sb
    .from('sub_accounts')
    .select('*')
    .eq('user_id', STATE.user.id)
    .order('created_at', { ascending: true });

  if (e1) { console.error(e1); return; }
  STATE.subAccounts = subs || [];

  for (const sa of STATE.subAccounts) {
    const { data: quizzes } = await sb
      .from('quizzes')
      .select('id, name, template_type, style_mode, skin_id')
      .eq('sub_account_id', sa.id)
      .order('created_at', { ascending: true });
    sa.quizzes = quizzes || [];
  }

  renderSidebar();
  renderDashboardStats();
};

/* Load full quiz data */
const loadQuiz = async (saId, quizId) => {
  const { data, error } = await sb
    .from('quizzes')
    .select('*')
    .eq('id', quizId)
    .single();

  if (error) { console.error(error); return; }
  STATE.currentSaId = saId;
  STATE.currentQuizId = quizId;
  STATE.currentQuiz = data;
  return data;
};
