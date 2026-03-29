/* ===== Code Generation Engine ===== */
/*
  GHL Compliance Rules:
  1. Arrow functions only (no function keyword)
  2. No IIFE wrappers
  3. Init pattern: const Q[N]_init = () => {}
  4. Triple-dispatch events: change + click + input with {bubbles:true}
  5. Q[N]_ variable prefixing
  6. Wildcard CSS visibility override
  7. Hide native GHL fields: display:none !important; position:absolute !important; left:-9999px !important;
  8. Unique selectors per sub-account
*/

/* ---------- Main Compiler ---------- */
const compileQuestion = (qIndex) => {
  if (!STATE.currentQuiz) return null;
  const q = STATE.currentQuiz.questions[qIndex];
  const s = STATE.currentQuiz.settings || {};
  if (!q) return null;

  const n = qIndex + 1;
  const prefix = `Q${n}_`;
  const selector = q.ghl_selector || '';

  /* Build based on type */
  switch (q.type) {
    case 'EXPERT_CARD': return buildExpertCard(n, prefix, q, s, selector);
    case 'IMAGE_2X2': return buildImage2x2(n, prefix, q, s, selector);
    case 'RANKED_3X2': return buildRanked(n, prefix, q, s, selector, 3, 2);
    case 'RANKED_3X3': return buildRanked(n, prefix, q, s, selector, 3, 3);
    case 'NUMBER': return buildNumber(n, prefix, q, s, selector);
    case 'ADDRESS': return buildAddress(n, prefix, q, s, selector);
    case 'LEAD_CAPTURE': return buildLeadCapture(n, prefix, q, s, selector);
    default: return null;
  }
};

/* ---------- Shared CSS Helpers ---------- */
const sharedCSS = (prefix, s) => `
<style>
  * { visibility: visible !important; }
  .${prefix}wrap { font-family: 'Nunito Sans', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; text-align: center; background: ${s.color_bg || '#0a0f1a'}; color: #fff; }
  .${prefix}title { font-size: 1.4rem; font-weight: 700; margin-bottom: 8px; color: #fff; }
  .${prefix}subtitle { font-size: 0.95rem; color: #aaa; margin-bottom: 20px; }
  .${prefix}agent { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding: 12px; border-radius: 12px; background: ${s.color_secondary || '#1a1a2e'}; }
  .${prefix}agent img { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; }
  .${prefix}agent-info { text-align: left; }
  .${prefix}agent-name { font-weight: 700; font-size: 0.95rem; }
  .${prefix}agent-title { font-size: 0.8rem; color: #aaa; }
</style>`;

const hideNativeCSS = (selector) => {
  if (!selector) return '';
  return `<style>${selector} { display: none !important; position: absolute !important; left: -9999px !important; }</style>`;
};

const agentHTML = (prefix, s) => {
  if (!s.agent_name && !s.agent_photo) return '';
  return `<div class="${prefix}agent">
  ${s.agent_photo ? `<img src="${s.agent_photo}" alt="Agent">` : ''}
  <div class="${prefix}agent-info">
    <div class="${prefix}agent-name">${s.agent_name || ''}</div>
    <div class="${prefix}agent-title">${s.agent_title || ''}</div>
  </div>
</div>`;
};

/* Triple-dispatch helper (GHL compliance rule #4) */
const tripleDispatchJS = (prefix, selectorVar) => `
const ${prefix}dispatch = (el) => {
  el.dispatchEvent(new Event('change', {bubbles: true}));
  el.dispatchEvent(new Event('click', {bubbles: true}));
  el.dispatchEvent(new Event('input', {bubbles: true}));
};`;

/* ---------- EXPERT CARD ---------- */
const buildExpertCard = (n, prefix, q, s, selector) => {
  const options = q.options || [];
  const optionsHTML = options.map((opt, i) => `
    <div class="${prefix}opt" data-val="${opt}" onclick="${prefix}select(this)">
      <span class="${prefix}opt-text">${opt}</span>
    </div>`).join('');

  return `<!-- Q${n}: ${q.title} -->
${hideNativeCSS(selector)}
${sharedCSS(prefix, s)}
<style>
  .${prefix}opt { padding: 14px 20px; margin: 8px 0; border-radius: 10px; background: ${s.color_secondary || '#1a1a2e'}; border: 2px solid transparent; cursor: pointer; transition: all 0.2s; }
  .${prefix}opt:hover { border-color: ${s.color_primary || '#00e5ff'}; transform: scale(1.02); }
  .${prefix}opt.active { border-color: ${s.color_primary || '#00e5ff'}; background: ${s.color_primary || '#00e5ff'}22; }
  .${prefix}opt-text { font-size: 1rem; font-weight: 600; }
</style>

<div class="${prefix}wrap">
  ${agentHTML(prefix, s)}
  <div class="${prefix}title">${q.title}</div>
  ${q.subtitle ? `<div class="${prefix}subtitle">${q.subtitle}</div>` : ''}
  <div class="${prefix}options">${optionsHTML}</div>
</div>

<script>
${tripleDispatchJS(prefix, selector)}
const ${prefix}select = (el) => {
  document.querySelectorAll('.${prefix}opt').forEach(o => o.classList.remove('active'));
  el.classList.add('active');
  const val = el.dataset.val;
  const field = document.querySelector('${selector}');
  if (field) {
    field.value = val;
    ${prefix}dispatch(field);
  }
  setTimeout(() => {
    const nextBtn = document.querySelector('.btn-next, [data-next], button[type="button"]');
    if (nextBtn) nextBtn.click();
  }, 400);
};
const ${prefix}init = () => { console.log('Q${n} Expert Card initialized'); };
${prefix}init();
</script>`;
};

/* ---------- IMAGE 2X2 ---------- */
const buildImage2x2 = (n, prefix, q, s, selector) => {
  const options = q.options || [];
  const images = (q.config && q.config.images) || [];
  const optionsHTML = options.map((opt, i) => `
    <div class="${prefix}img-opt" data-val="${opt}" onclick="${prefix}select(this)">
      ${images[i] ? `<img src="${images[i]}" alt="${opt}">` : `<div class="${prefix}img-placeholder">${opt.charAt(0)}</div>`}
      <span>${opt}</span>
    </div>`).join('');

  return `<!-- Q${n}: ${q.title} -->
${hideNativeCSS(selector)}
${sharedCSS(prefix, s)}
<style>
  .${prefix}grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .${prefix}img-opt { padding: 16px; border-radius: 12px; background: ${s.color_secondary || '#1a1a2e'}; border: 2px solid transparent; cursor: pointer; text-align: center; transition: all 0.2s; }
  .${prefix}img-opt:hover { border-color: ${s.color_primary || '#00e5ff'}; transform: scale(1.03); }
  .${prefix}img-opt.active { border-color: ${s.color_primary || '#00e5ff'}; background: ${s.color_primary || '#00e5ff'}22; }
  .${prefix}img-opt img { width: 100%; height: 100px; object-fit: cover; border-radius: 8px; margin-bottom: 8px; }
  .${prefix}img-placeholder { width: 80px; height: 80px; border-radius: 50%; background: ${s.color_primary || '#00e5ff'}33; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 700; margin: 0 auto 8px; }
  .${prefix}img-opt span { font-weight: 600; font-size: 0.9rem; }
</style>

<div class="${prefix}wrap">
  ${agentHTML(prefix, s)}
  <div class="${prefix}title">${q.title}</div>
  ${q.subtitle ? `<div class="${prefix}subtitle">${q.subtitle}</div>` : ''}
  <div class="${prefix}grid">${optionsHTML}</div>
</div>

<script>
${tripleDispatchJS(prefix, selector)}
const ${prefix}select = (el) => {
  document.querySelectorAll('.${prefix}img-opt').forEach(o => o.classList.remove('active'));
  el.classList.add('active');
  const val = el.dataset.val;
  const field = document.querySelector('${selector}');
  if (field) { field.value = val; ${prefix}dispatch(field); }
  setTimeout(() => {
    const nextBtn = document.querySelector('.btn-next, [data-next], button[type="button"]');
    if (nextBtn) nextBtn.click();
  }, 400);
};
const ${prefix}init = () => { console.log('Q${n} Image 2x2 initialized'); };
${prefix}init();
</script>`;
};

/* ---------- RANKED GRID ---------- */
const buildRanked = (n, prefix, q, s, selector, cols, rows) => {
  const options = q.options || [];
  const optionsHTML = options.map((opt, i) => `
    <div class="${prefix}rank-opt" data-val="${opt}" data-rank="0" onclick="${prefix}toggleRank(this)">
      <span class="${prefix}rank-badge"></span>
      <span>${opt}</span>
    </div>`).join('');

  return `<!-- Q${n}: ${q.title} -->
${hideNativeCSS(selector)}
${sharedCSS(prefix, s)}
<style>
  .${prefix}rank-grid { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 10px; }
  .${prefix}rank-opt { padding: 14px 10px; border-radius: 10px; background: ${s.color_secondary || '#1a1a2e'}; border: 2px solid transparent; cursor: pointer; text-align: center; position: relative; transition: all 0.2s; }
  .${prefix}rank-opt:hover { border-color: ${s.color_primary || '#00e5ff'}; }
  .${prefix}rank-opt.ranked { border-color: ${s.color_primary || '#00e5ff'}; background: ${s.color_primary || '#00e5ff'}22; }
  .${prefix}rank-badge { position: absolute; top: -8px; right: -8px; width: 24px; height: 24px; border-radius: 50%; background: ${s.color_accent || '#ff6b35'}; color: #fff; font-size: 0.75rem; font-weight: 700; display: none; align-items: center; justify-content: center; }
  .${prefix}rank-opt.ranked .${prefix}rank-badge { display: flex; }
  .${prefix}confirm-btn { margin-top: 16px; padding: 12px 32px; border-radius: 8px; background: ${s.color_primary || '#00e5ff'}; color: #000; font-weight: 700; border: none; cursor: pointer; font-size: 1rem; }
</style>

<div class="${prefix}wrap">
  ${agentHTML(prefix, s)}
  <div class="${prefix}title">${q.title}</div>
  ${q.subtitle ? `<div class="${prefix}subtitle">${q.subtitle}</div>` : ''}
  <div class="${prefix}rank-grid">${optionsHTML}</div>
  <button class="${prefix}confirm-btn" onclick="${prefix}confirm()">Confirm Selection</button>
</div>

<script>
${tripleDispatchJS(prefix, selector)}
let ${prefix}rankOrder = [];
const ${prefix}toggleRank = (el) => {
  const val = el.dataset.val;
  const idx = ${prefix}rankOrder.indexOf(val);
  if (idx > -1) {
    ${prefix}rankOrder.splice(idx, 1);
    el.classList.remove('ranked');
    el.querySelector('.${prefix}rank-badge').textContent = '';
  } else {
    ${prefix}rankOrder.push(val);
    el.classList.add('ranked');
  }
  document.querySelectorAll('.${prefix}rank-opt.ranked').forEach(o => {
    const ri = ${prefix}rankOrder.indexOf(o.dataset.val);
    o.querySelector('.${prefix}rank-badge').textContent = ri + 1;
  });
};
const ${prefix}confirm = () => {
  if (${prefix}rankOrder.length === 0) return;
  const val = ${prefix}rankOrder.join(', ');
  const field = document.querySelector('${selector}');
  if (field) { field.value = val; ${prefix}dispatch(field); }
  setTimeout(() => {
    const nextBtn = document.querySelector('.btn-next, [data-next], button[type="button"]');
    if (nextBtn) nextBtn.click();
  }, 400);
};
const ${prefix}init = () => { console.log('Q${n} Ranked ${cols}x${rows} initialized'); };
${prefix}init();
</script>`;
};

/* ---------- NUMBER ---------- */
const buildNumber = (n, prefix, q, s, selector) => {
  const cfg = q.config || {};
  return `<!-- Q${n}: ${q.title} -->
${hideNativeCSS(selector)}
${sharedCSS(prefix, s)}
<style>
  .${prefix}num-wrap { display: flex; align-items: center; gap: 8px; justify-content: center; margin: 20px 0; }
  .${prefix}num-prefix { font-size: 1.5rem; font-weight: 700; color: ${s.color_primary || '#00e5ff'}; }
  .${prefix}num-input { width: 200px; padding: 12px 16px; font-size: 1.3rem; font-weight: 700; border-radius: 10px; border: 2px solid ${s.color_secondary || '#1a1a2e'}; background: ${s.color_secondary || '#1a1a2e'}; color: #fff; text-align: center; outline: none; }
  .${prefix}num-input:focus { border-color: ${s.color_primary || '#00e5ff'}; }
  .${prefix}next-btn { margin-top: 16px; padding: 12px 32px; border-radius: 8px; background: ${s.color_primary || '#00e5ff'}; color: #000; font-weight: 700; border: none; cursor: pointer; font-size: 1rem; }
</style>

<div class="${prefix}wrap">
  ${agentHTML(prefix, s)}
  <div class="${prefix}title">${q.title}</div>
  ${q.subtitle ? `<div class="${prefix}subtitle">${q.subtitle}</div>` : ''}
  <div class="${prefix}num-wrap">
    ${cfg.prefix ? `<span class="${prefix}num-prefix">${cfg.prefix}</span>` : ''}
    <input type="number" class="${prefix}num-input" id="${prefix}numInput" placeholder="${cfg.placeholder || ''}" min="${cfg.min || 0}" max="${cfg.max || 99999999}">
  </div>
  <button class="${prefix}next-btn" onclick="${prefix}submit()">Continue</button>
</div>

<script>
${tripleDispatchJS(prefix, selector)}
const ${prefix}submit = () => {
  const val = document.getElementById('${prefix}numInput').value;
  if (!val) return;
  const field = document.querySelector('${selector}');
  if (field) { field.value = val; ${prefix}dispatch(field); }
  setTimeout(() => {
    const nextBtn = document.querySelector('.btn-next, [data-next], button[type="button"]');
    if (nextBtn) nextBtn.click();
  }, 400);
};
const ${prefix}init = () => { console.log('Q${n} Number initialized'); };
${prefix}init();
</script>`;
};

/* ---------- ADDRESS ---------- */
const buildAddress = (n, prefix, q, s, selector) => {
  return `<!-- Q${n}: ${q.title} -->
${hideNativeCSS(selector)}
${sharedCSS(prefix, s)}
<style>
  .${prefix}addr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 16px 0; text-align: left; }
  .${prefix}addr-grid.full { grid-template-columns: 1fr; }
  .${prefix}addr-label { font-size: 0.8rem; color: #aaa; margin-bottom: 4px; }
  .${prefix}addr-input { width: 100%; padding: 10px 14px; border-radius: 8px; border: 2px solid ${s.color_secondary || '#1a1a2e'}; background: ${s.color_secondary || '#1a1a2e'}; color: #fff; font-size: 0.95rem; outline: none; box-sizing: border-box; }
  .${prefix}addr-input:focus { border-color: ${s.color_primary || '#00e5ff'}; }
  .${prefix}next-btn { margin-top: 16px; padding: 12px 32px; border-radius: 8px; background: ${s.color_primary || '#00e5ff'}; color: #000; font-weight: 700; border: none; cursor: pointer; font-size: 1rem; }
</style>

<div class="${prefix}wrap">
  ${agentHTML(prefix, s)}
  <div class="${prefix}title">${q.title}</div>
  ${q.subtitle ? `<div class="${prefix}subtitle">${q.subtitle}</div>` : ''}
  <div class="${prefix}addr-grid full">
    <div><div class="${prefix}addr-label">Street Address</div><input class="${prefix}addr-input" id="${prefix}street" placeholder="123 Main St"></div>
  </div>
  <div class="${prefix}addr-grid">
    <div><div class="${prefix}addr-label">City</div><input class="${prefix}addr-input" id="${prefix}city" placeholder="City"></div>
    <div><div class="${prefix}addr-label">State</div><input class="${prefix}addr-input" id="${prefix}state" placeholder="State"></div>
  </div>
  <div class="${prefix}addr-grid">
    <div><div class="${prefix}addr-label">ZIP Code</div><input class="${prefix}addr-input" id="${prefix}zip" placeholder="12345"></div>
    <div></div>
  </div>
  <button class="${prefix}next-btn" onclick="${prefix}submit()">Continue</button>
</div>

<script>
${tripleDispatchJS(prefix, selector)}
const ${prefix}submit = () => {
  const street = document.getElementById('${prefix}street').value;
  const city = document.getElementById('${prefix}city').value;
  const state = document.getElementById('${prefix}state').value;
  const zip = document.getElementById('${prefix}zip').value;
  const val = [street, city, state, zip].filter(v => v).join(', ');
  if (!val) return;
  const field = document.querySelector('${selector}');
  if (field) { field.value = val; ${prefix}dispatch(field); }
  setTimeout(() => {
    const nextBtn = document.querySelector('.btn-next, [data-next], button[type="button"]');
    if (nextBtn) nextBtn.click();
  }, 400);
};
const ${prefix}init = () => { console.log('Q${n} Address initialized'); };
${prefix}init();
</script>`;
};

/* ---------- LEAD CAPTURE ---------- */
const buildLeadCapture = (n, prefix, q, s, selector) => {
  const fields = (q.config && q.config.fields) || ['first_name', 'email', 'phone'];
  const fieldLabels = {
    first_name: 'First Name',
    last_name: 'Last Name',
    email: 'Email Address',
    phone: 'Phone Number',
  };

  const fieldsHTML = fields.map(f => {
    const type = f === 'email' ? 'email' : (f === 'phone' ? 'tel' : 'text');
    return `<div>
      <div class="${prefix}lc-label">${fieldLabels[f] || f}</div>
      <input type="${type}" class="${prefix}lc-input" id="${prefix}field_${f}" placeholder="${fieldLabels[f] || f}">
    </div>`;
  }).join('');

  const termsHTML = s.terms_url ? `
  <div class="${prefix}terms">
    <label><input type="checkbox" id="${prefix}terms_check"> I agree to the <a href="${s.terms_url}" target="_blank" style="color:${s.color_primary || '#00e5ff'}">Terms</a>${s.privacy_url ? ` and <a href="${s.privacy_url}" target="_blank" style="color:${s.color_primary || '#00e5ff'}">Privacy Policy</a>` : ''}</label>
  </div>` : '';

  return `<!-- Q${n}: ${q.title} -->
${hideNativeCSS(selector)}
${sharedCSS(prefix, s)}
<style>
  .${prefix}lc-form { display: flex; flex-direction: column; gap: 12px; margin: 16px 0; text-align: left; }
  .${prefix}lc-label { font-size: 0.8rem; color: #aaa; margin-bottom: 4px; }
  .${prefix}lc-input { width: 100%; padding: 12px 14px; border-radius: 8px; border: 2px solid ${s.color_secondary || '#1a1a2e'}; background: ${s.color_secondary || '#1a1a2e'}; color: #fff; font-size: 1rem; outline: none; box-sizing: border-box; }
  .${prefix}lc-input:focus { border-color: ${s.color_primary || '#00e5ff'}; }
  .${prefix}terms { font-size: 0.8rem; color: #aaa; margin: 8px 0; }
  .${prefix}submit-btn { padding: 14px 32px; border-radius: 8px; background: ${s.color_accent || '#ff6b35'}; color: #fff; font-weight: 700; border: none; cursor: pointer; font-size: 1.1rem; width: 100%; transition: transform 0.2s; }
  .${prefix}submit-btn:hover { transform: scale(1.02); }
  .${prefix}logo { max-height: 40px; margin-bottom: 12px; }
</style>

<div class="${prefix}wrap">
  ${s.logo_url ? `<img src="${s.logo_url}" class="${prefix}logo" alt="Logo">` : ''}
  ${agentHTML(prefix, s)}
  <div class="${prefix}title">${q.title}</div>
  ${q.subtitle ? `<div class="${prefix}subtitle">${q.subtitle}</div>` : ''}
  <div class="${prefix}lc-form">
    ${fieldsHTML}
  </div>
  ${termsHTML}
  <button class="${prefix}submit-btn" onclick="${prefix}submit()">Get My Results</button>
</div>

<script>
${tripleDispatchJS(prefix, selector)}
const ${prefix}submit = () => {
  ${s.terms_url ? `const termsOk = document.getElementById('${prefix}terms_check').checked;
  if (!termsOk) { alert('Please agree to the terms.'); return; }` : ''}
  ${s.terms_selector ? `const termsField = document.querySelector('${s.terms_selector}');
  if (termsField) { termsField.checked = true; ${prefix}dispatch(termsField); }` : ''}
  const vals = {};
  ${fields.map(f => `vals['${f}'] = document.getElementById('${prefix}field_${f}').value;`).join('\n  ')}
  const allVals = Object.values(vals).join('|');
  const field = document.querySelector('${selector}');
  if (field) { field.value = allVals; ${prefix}dispatch(field); }
  setTimeout(() => {
    const nextBtn = document.querySelector('.btn-next, [data-next], button[type="button"]');
    if (nextBtn) nextBtn.click();
  }, 600);
};
const ${prefix}init = () => { console.log('Q${n} Lead Capture initialized'); };
${prefix}init();
</script>`;
};

/* ---------- Loader Code ---------- */
const compileLoaderCode = () => {
  if (!STATE.currentQuiz) return '';
  const s = STATE.currentQuiz.settings || {};
  return `<!-- PQC Loader Screen -->
<style>
  .pqc-loader-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: ${s.color_bg || '#0a0f1a'}; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 99999; transition: opacity 0.5s; }
  .pqc-loader-overlay.hide { opacity: 0; pointer-events: none; }
  .pqc-loader-spinner { width: 48px; height: 48px; border: 4px solid ${s.color_secondary || '#1a1a2e'}; border-top-color: ${s.color_primary || '#00e5ff'}; border-radius: 50%; animation: pqcSpin 0.8s linear infinite; }
  @keyframes pqcSpin { to { transform: rotate(360deg); } }
  .pqc-loader-text { margin-top: 16px; font-family: 'Nunito Sans', sans-serif; color: #aaa; font-size: 0.95rem; }
  ${s.logo_url ? `.pqc-loader-logo { max-height: 50px; margin-bottom: 20px; }` : ''}
</style>
<div class="pqc-loader-overlay" id="pqcLoader">
  ${s.logo_url ? `<img src="${s.logo_url}" class="pqc-loader-logo" alt="Logo">` : ''}
  <div class="pqc-loader-spinner"></div>
  <div class="pqc-loader-text">Loading your experience...</div>
</div>
<script>
const pqcHideLoader = () => {
  const loader = document.getElementById('pqcLoader');
  if (loader) { loader.classList.add('hide'); setTimeout(() => loader.remove(), 600); }
};
setTimeout(pqcHideLoader, 2500);
</script>`;
};
