/* ===== Effects Library ===== */

const EFFECTS = [
  /* Core Effects */
  {
    id: 'confetti',
    name: 'Confetti Burst',
    category: 'Core Effects',
    type: 'Visual',
    description: 'Triggers a confetti burst animation when the user makes a selection.',
    code: `<style>
.confetti-piece { position: fixed; width: 10px; height: 10px; z-index: 9999; pointer-events: none; animation: confettiFall 1.5s ease-out forwards; }
@keyframes confettiFall {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}
</style>
<script>
const triggerConfetti = (count = 30) => {
  const colors = ['#00e5ff','#ff6b35','#2ecc71','#f39c12','#e74c3c','#9b59b6'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDelay = Math.random() * 0.5 + 's';
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2000);
  }
};
</script>`,
  },
  {
    id: 'progress-bar',
    name: 'Progress Bar',
    category: 'Core Effects',
    type: 'UI',
    description: 'Shows a progress bar at the top of the quiz indicating completion percentage.',
    code: `<style>
.pqc-progress { position: fixed; top: 0; left: 0; width: 100%; height: 4px; background: #1a1a2e; z-index: 9999; }
.pqc-progress-fill { height: 100%; background: linear-gradient(90deg, #00e5ff, #ff6b35); transition: width 0.4s ease; width: 0%; }
</style>
<div class="pqc-progress"><div class="pqc-progress-fill" id="pqcProgressFill"></div></div>
<script>
const updateProgress = (current, total) => {
  const pct = Math.round((current / total) * 100);
  document.getElementById('pqcProgressFill').style.width = pct + '%';
};
</script>`,
  },
  {
    id: 'fade-in',
    name: 'Fade In Transition',
    category: 'Core Effects',
    type: 'Animation',
    description: 'Smoothly fades in each question when it becomes visible.',
    code: `<style>
.pqc-fadein { opacity: 0; transform: translateY(20px); animation: pqcFadeIn 0.5s ease forwards; }
@keyframes pqcFadeIn {
  to { opacity: 1; transform: translateY(0); }
}
</style>
<script>
const applyFadeIn = (el) => { el.classList.add('pqc-fadein'); };
</script>`,
  },
  {
    id: 'slide-up',
    name: 'Slide Up Entrance',
    category: 'Core Effects',
    type: 'Animation',
    description: 'Slides question content up from below with a spring-like feel.',
    code: `<style>
.pqc-slideup { opacity: 0; transform: translateY(60px); animation: pqcSlideUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
@keyframes pqcSlideUp {
  to { opacity: 1; transform: translateY(0); }
}
</style>
<script>
const applySlideUp = (el) => { el.classList.add('pqc-slideup'); };
</script>`,
  },
  {
    id: 'shake-wrong',
    name: 'Shake on Error',
    category: 'Core Effects',
    type: 'Feedback',
    description: 'Shakes the input field when validation fails.',
    code: `<style>
.pqc-shake { animation: pqcShake 0.4s ease; }
@keyframes pqcShake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-8px); }
  40%, 80% { transform: translateX(8px); }
}
</style>
<script>
const shakeElement = (el) => {
  el.classList.add('pqc-shake');
  setTimeout(() => el.classList.remove('pqc-shake'), 500);
};
</script>`,
  },

  /* Button Effects */
  {
    id: 'pulse-btn',
    name: 'Pulse Button',
    category: 'Button Effects',
    type: 'Animation',
    description: 'Adds a pulsing glow effect to CTA buttons.',
    code: `<style>
.pqc-pulse-btn { animation: pqcPulse 2s infinite; }
@keyframes pqcPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(0,229,255,0.4); }
  50% { box-shadow: 0 0 0 12px rgba(0,229,255,0); }
}
</style>`,
  },
  {
    id: 'ripple-btn',
    name: 'Ripple Click',
    category: 'Button Effects',
    type: 'Interactive',
    description: 'Material Design ripple effect on button click.',
    code: `<style>
.pqc-ripple { position: relative; overflow: hidden; }
.pqc-ripple-wave { position: absolute; border-radius: 50%; background: rgba(255,255,255,0.3); transform: scale(0); animation: pqcRipple 0.6s ease-out; pointer-events: none; }
@keyframes pqcRipple { to { transform: scale(4); opacity: 0; } }
</style>
<script>
const addRipple = (btn) => {
  btn.classList.add('pqc-ripple');
  btn.addEventListener('click', (e) => {
    const wave = document.createElement('span');
    wave.className = 'pqc-ripple-wave';
    const rect = btn.getBoundingClientRect();
    wave.style.left = (e.clientX - rect.left) + 'px';
    wave.style.top = (e.clientY - rect.top) + 'px';
    wave.style.width = wave.style.height = Math.max(rect.width, rect.height) + 'px';
    btn.appendChild(wave);
    setTimeout(() => wave.remove(), 600);
  });
};
</script>`,
  },
  {
    id: 'gradient-btn',
    name: 'Gradient Shift Button',
    category: 'Button Effects',
    type: 'Visual',
    description: 'Animated gradient background that shifts on hover.',
    code: `<style>
.pqc-gradient-btn { background: linear-gradient(135deg, #00e5ff, #ff6b35, #00e5ff); background-size: 200% 200%; animation: pqcGradShift 3s ease infinite; border: none; color: #fff; font-weight: 700; padding: 14px 28px; border-radius: 8px; cursor: pointer; }
@keyframes pqcGradShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
</style>`,
  },

  /* Utilities & Resources */
  {
    id: 'auto-scroll',
    name: 'Auto-Scroll to Next',
    category: 'Utilities & Resources',
    type: 'Utility',
    description: 'Smoothly scrolls to the next question after selection.',
    code: `<script>
const scrollToNext = (currentEl) => {
  const next = currentEl.nextElementSibling;
  if (next) next.scrollIntoView({ behavior: 'smooth', block: 'center' });
};
</script>`,
  },
  {
    id: 'typing-effect',
    name: 'Typing Effect',
    category: 'Utilities & Resources',
    type: 'Visual',
    description: 'Types out question text character by character.',
    code: `<script>
const typeText = (el, text, speed = 30) => {
  el.textContent = '';
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += text[i];
    i++;
    if (i >= text.length) clearInterval(timer);
  }, speed);
};
</script>`,
  },
  {
    id: 'countdown-timer',
    name: 'Countdown Timer',
    category: 'Utilities & Resources',
    type: 'Urgency',
    description: 'Adds a countdown timer to create urgency.',
    code: `<style>
.pqc-timer { font-family: 'Nunito Sans', sans-serif; font-size: 1.2rem; font-weight: 700; color: #ff6b35; text-align: center; padding: 8px; }
</style>
<div class="pqc-timer" id="pqcTimer"></div>
<script>
const startTimer = (seconds, elId = 'pqcTimer') => {
  const el = document.getElementById(elId);
  let remaining = seconds;
  const tick = () => {
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    el.textContent = m + ':' + (s < 10 ? '0' : '') + s;
    if (remaining <= 0) { clearInterval(interval); el.textContent = 'Time\\'s up!'; return; }
    remaining--;
  };
  tick();
  const interval = setInterval(tick, 1000);
};
</script>`,
  },
];

/* ---------- Render Effects Tab ---------- */
const renderEffects = () => {
  const el = document.getElementById('effects-list');
  if (!el) return;

  const categories = [...new Set(EFFECTS.map(e => e.category))];

  el.innerHTML = categories.map(cat => `
    <div class="effects-category">
      <h3 class="effects-cat-title">${cat}</h3>
      ${EFFECTS.filter(e => e.category === cat).map(e => `
        <div class="effect-card" id="effect-${e.id}">
          <div class="effect-header" onclick="toggleEffectCard('${e.id}')">
            <div class="effect-header-left">
              <span class="effect-type-badge">${e.type}</span>
              <span class="effect-name">${e.name}</span>
            </div>
            <span class="accordion-arrow">▼</span>
          </div>
          <div class="effect-body" id="effect-body-${e.id}">
            <p class="effect-desc">${e.description}</p>
            <div class="code-output">
              <div class="code-output-header">
                <span>Code</span>
                <button class="btn btn-sm btn-ghost" onclick="copyEffectCode('${e.id}')">📋 Copy</button>
              </div>
              <textarea class="code-textarea" readonly>${escHtml(e.code)}</textarea>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('');
};

const toggleEffectCard = (id) => {
  const body = document.getElementById('effect-body-' + id);
  if (body) body.classList.toggle('active');
};

const copyEffectCode = (id) => {
  const effect = EFFECTS.find(e => e.id === id);
  if (effect) copyToClipboard(effect.code, effect.name);
};

/* Auto-render when effects tab shown */
const _origShowTab = showTab;
const showTabHooked = (tabName) => {
  _origShowTab(tabName);
  if (tabName === 'effects') renderEffects();
  if (tabName === 'vault') renderVault();
  if (tabName === 'snapshots') renderSnapshots();
  if (tabName === 'library') renderLibrary();
  if (tabName === 'faq') renderFAQ();
};
window.showTab = showTabHooked;
