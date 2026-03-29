/* ===== Dashboard Tab ===== */

const GHL_COMPLIANCE_RULES = [
  { num: 1, title: 'Arrow Functions Only', desc: 'No function keyword. Use const fn = () => {} syntax exclusively.' },
  { num: 2, title: 'No IIFE Wrappers', desc: 'Do not wrap code in immediately-invoked function expressions.' },
  { num: 3, title: 'Init Pattern', desc: 'Use const Q[N]_init = () => {} pattern for each question initializer.' },
  { num: 4, title: 'Triple-Dispatch Events', desc: 'Dispatch change, click, and input events with {bubbles:true} on every value set.' },
  { num: 5, title: 'Q[N]_ Variable Prefixing', desc: 'Prefix all variables with Q[N]_ to avoid collisions between questions.' },
  { num: 6, title: 'Wildcard CSS Visibility', desc: 'Use * selector to override GHL visibility resets on custom elements.' },
  { num: 7, title: 'Hide Native GHL Fields', desc: 'Hide native fields with display:none !important; position:absolute !important; left:-9999px !important;' },
  { num: 8, title: 'Unique Selectors Per Sub-Account', desc: 'GHL field selector IDs are unique per sub-account — never hardcode them.' },
];

const RESOURCES = [
  { title: 'Getting Started', desc: 'Learn how to set up your first quiz funnel in GHL.', icon: '🎬' },
  { title: 'GHL Survey Setup', desc: 'How to create and configure surveys in GoHighLevel.', icon: '📋' },
  { title: 'Code Deployment', desc: 'How to paste generated code into GHL custom code fields.', icon: '🚀' },
];

const renderDashboardStats = () => {
  const saCount = STATE.subAccounts.length;
  let quizCount = 0;
  let codesCount = 0;
  STATE.subAccounts.forEach(sa => {
    quizCount += (sa.quizzes || []).length;
  });
  if (STATE.currentQuiz && STATE.currentQuiz.generated_codes) {
    codesCount = Object.keys(STATE.currentQuiz.generated_codes).length;
  }

  document.getElementById('stat-sa-count').textContent = saCount;
  document.getElementById('stat-quiz-count').textContent = quizCount;
  document.getElementById('stat-codes-count').textContent = codesCount;

  renderComplianceRules();
  renderResources();
  renderTierUpsell();
  renderKeyProgressDashboard();
};

const renderComplianceRules = () => {
  const el = document.getElementById('compliance-rules');
  if (!el) return;
  el.innerHTML = GHL_COMPLIANCE_RULES.map(r => `
    <div class="compliance-rule">
      <span class="compliance-num">${r.num}</span>
      <div>
        <strong>${r.title}</strong>
        <p>${r.desc}</p>
      </div>
    </div>
  `).join('');
};

const renderResources = () => {
  const el = document.getElementById('resources-grid');
  if (!el) return;
  el.innerHTML = RESOURCES.map(r => `
    <div class="resource-card">
      <div class="resource-icon">${r.icon}</div>
      <h4>${r.title}</h4>
      <p>${r.desc}</p>
    </div>
  `).join('');
};

const renderTierUpsell = () => {
  const el = document.getElementById('tier2-upsell');
  if (!el || !STATE.profile) return;
  el.style.display = STATE.profile.tier === 'tier1' ? 'block' : 'none';
};

const renderKeyProgressDashboard = () => {
  const el = document.getElementById('key-progress-dashboard');
  if (!el) return;
  /* Will be populated by library.js once loaded */
  el.innerHTML = '<p>Submit quizzes to the Community Library to earn contributor keys.</p>';
};
