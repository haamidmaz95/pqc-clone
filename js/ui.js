/* ===== UI Helpers — Tabs, Modals, Toasts, Sidebar ===== */

/* ---------- Tab Navigation ---------- */
const showTab = (tabName) => {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));

  const tab = document.getElementById('tab-' + tabName);
  if (tab) tab.classList.add('active');

  const navBtn = document.querySelector(`[data-tab="${tabName}"]`);
  if (navBtn) navBtn.classList.add('active');

  /* Refresh tab data */
  if (tabName === 'dashboard') renderDashboardStats();
  if (tabName === 'vault') renderVault();
  if (tabName === 'library') renderLibrary();
};

/* ---------- Modal Management ---------- */
const _modalHooks = [];
const openModal = (id) => {
  _modalHooks.forEach(fn => fn(id));
  const m = document.getElementById(id);
  if (m) { m.classList.add('active'); document.body.classList.add('modal-open'); }
};

const closeModal = (id) => {
  const m = document.getElementById(id);
  if (m) { m.classList.remove('active'); document.body.classList.remove('modal-open'); }
};

const closeAllModals = () => {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  document.body.classList.remove('modal-open');
};

/* ---------- Toast Notifications ---------- */
let _toastTimer = null;
const toast = (msg, type = 'info') => {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show ' + type;
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { el.classList.remove('show'); }, 3500);
};

let _ptsTimer = null;
const ptsToast = (amount) => {
  const el = document.getElementById('pts-toast');
  el.textContent = '+' + amount + ' pts';
  el.classList.add('show');
  if (_ptsTimer) clearTimeout(_ptsTimer);
  _ptsTimer = setTimeout(() => { el.classList.remove('show'); }, 2500);
};

/* ---------- Sidebar ---------- */
const toggleSidebar = () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
};

const closeSidebar = () => {
  document.getElementById('sidebar').classList.add('collapsed');
};

const renderSidebar = () => {
  const list = document.getElementById('sa-list');
  if (!list) return;

  if (STATE.subAccounts.length === 0) {
    list.innerHTML = `
      <div class="sa-empty">
        <div class="sa-empty-icon">📁</div>
        <p>No sub-accounts yet</p>
      </div>`;
    return;
  }

  list.innerHTML = STATE.subAccounts.map(sa => {
    const isActive = sa.id === STATE.currentSaId;
    const quizCount = sa.quizzes ? sa.quizzes.length : 0;
    const quizListHtml = (sa.quizzes || []).map(q => {
      const qActive = q.id === STATE.currentQuizId;
      return `<div class="sa-quiz ${qActive ? 'active' : ''}" onclick="event.stopPropagation(); selectQuiz('${sa.id}','${q.id}')">
        <span class="sa-quiz-dot">●</span> ${escHtml(q.name)}
      </div>`;
    }).join('');

    return `<div class="sa-item ${isActive ? 'active' : ''}" onclick="selectSa('${sa.id}')">
      <div class="sa-header">
        <span class="sa-initial">${sa.name.charAt(0).toUpperCase()}</span>
        <span class="sa-name">${escHtml(sa.name)}</span>
        <span class="sa-count">${quizCount}</span>
      </div>
      ${quizListHtml}
    </div>`;
  }).join('');
};

/* ---------- Utility ---------- */
const escHtml = (str) => {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
};

const copyToClipboard = async (text, label) => {
  try {
    await navigator.clipboard.writeText(text);
    toast((label || 'Code') + ' copied to clipboard!', 'success');
  } catch {
    /* Fallback */
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast((label || 'Code') + ' copied!', 'success');
  }
};

/* ---------- Preview ---------- */
const togglePreview = (containerId) => {
  const el = document.getElementById(containerId);
  if (el) el.classList.toggle('active');
};

const setPreviewViewport = (containerId, mode) => {
  const el = document.getElementById(containerId);
  if (!el) return;
  const iframe = el.querySelector('iframe');
  if (!iframe) return;
  iframe.style.width = mode === 'mobile' ? '375px' : '100%';
  el.querySelectorAll('.preview-vp-btn').forEach(b => b.classList.remove('active'));
  el.querySelector(`[data-vp="${mode}"]`).classList.add('active');
};

/* ---------- Screen switching ---------- */
const showScreen = (screenId) => {
  ['loading-screen', 'auth-screen', 'license-screen', 'app'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', id === screenId);
  });
};
