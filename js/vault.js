/* ===== Vault / Skins System ===== */

const SKINS = [
  /* COSMETIC-STANDARD (available to all) */
  { id: 'default', name: 'Default', category: 'COSMETIC-STANDARD', cost: 0, preview: { primary: '#00e5ff', secondary: '#1a1a2e', accent: '#ff6b35', bg: '#0a0f1a' } },
  { id: 'midnight', name: 'Midnight', category: 'COSMETIC-STANDARD', cost: 50, preview: { primary: '#7c3aed', secondary: '#1e1b4b', accent: '#f59e0b', bg: '#0c0a1d' } },
  { id: 'ocean', name: 'Ocean Breeze', category: 'COSMETIC-STANDARD', cost: 50, preview: { primary: '#06b6d4', secondary: '#164e63', accent: '#f97316', bg: '#0a1628' } },
  { id: 'forest', name: 'Forest', category: 'COSMETIC-STANDARD', cost: 75, preview: { primary: '#22c55e', secondary: '#14532d', accent: '#eab308', bg: '#0a1a0f' } },
  { id: 'sunset', name: 'Sunset Glow', category: 'COSMETIC-STANDARD', cost: 75, preview: { primary: '#f97316', secondary: '#431407', accent: '#ec4899', bg: '#1a0a05' } },
  { id: 'rose', name: 'Rose Gold', category: 'COSMETIC-STANDARD', cost: 100, preview: { primary: '#f43f5e', secondary: '#4c0519', accent: '#d4a574', bg: '#1a0810' } },
  { id: 'arctic', name: 'Arctic', category: 'COSMETIC-STANDARD', cost: 100, preview: { primary: '#38bdf8', secondary: '#0c4a6e', accent: '#a3e635', bg: '#0a1520' } },

  /* NICHE-NICHE (themed for industries) */
  { id: 'realty-pro', name: 'Realty Pro', category: 'NICHE-NICHE', cost: 150, preview: { primary: '#c9a96e', secondary: '#1a1510', accent: '#b8860b', bg: '#0f0d08' } },
  { id: 'health-glow', name: 'Health Glow', category: 'NICHE-NICHE', cost: 150, preview: { primary: '#10b981', secondary: '#064e3b', accent: '#34d399', bg: '#051f14' } },
  { id: 'auto-drive', name: 'Auto Drive', category: 'NICHE-NICHE', cost: 150, preview: { primary: '#ef4444', secondary: '#450a0a', accent: '#fbbf24', bg: '#1a0505' } },

  /* COSMETIC-TIER2 (premium, requires tier2) */
  { id: 'neon-pulse', name: 'Neon Pulse', category: 'COSMETIC-TIER2', cost: 200, preview: { primary: '#ff00ff', secondary: '#1a0033', accent: '#00ff88', bg: '#0a001a' }, tier2: true },
  { id: 'gold-luxury', name: 'Gold Luxury', category: 'COSMETIC-TIER2', cost: 250, preview: { primary: '#ffd700', secondary: '#1a1500', accent: '#ffffff', bg: '#0a0800' }, tier2: true },
  { id: 'chrome', name: 'Chrome', category: 'COSMETIC-TIER2', cost: 300, preview: { primary: '#e2e8f0', secondary: '#334155', accent: '#60a5fa', bg: '#0f172a' }, tier2: true },
];

let _userUnlocks = [];

const renderVault = async () => {
  /* Load user unlocks */
  if (STATE.user) {
    const { data } = await sb.from('vault_unlocks').select('skin_id').eq('user_id', STATE.user.id);
    _userUnlocks = (data || []).map(d => d.skin_id);
  }
  /* Default is always unlocked */
  if (!_userUnlocks.includes('default')) _userUnlocks.push('default');

  document.getElementById('vault-pts').textContent = STATE.profile ? STATE.profile.points : 0;

  const grid = document.getElementById('vault-grid');
  if (!grid) return;

  const categories = [...new Set(SKINS.map(s => s.category))];

  grid.innerHTML = categories.map(cat => `
    <div class="vault-category">
      <h3 class="vault-cat-title">${cat.replace(/-/g, ' ')}</h3>
      <div class="vault-skin-row">
        ${SKINS.filter(s => s.category === cat).map(skin => {
          const unlocked = _userUnlocks.includes(skin.id);
          const isActive = STATE.profile && STATE.profile.active_skin === skin.id;
          const canAfford = STATE.profile && STATE.profile.points >= skin.cost;
          const needsTier2 = skin.tier2 && STATE.profile && STATE.profile.tier !== 'tier2';

          return `
          <div class="vault-skin-card ${isActive ? 'active-skin' : ''} ${unlocked ? 'unlocked' : 'locked'}">
            <div class="skin-preview" style="background:${skin.preview.bg}; border:2px solid ${skin.preview.primary};">
              <div class="skin-preview-bar" style="background:${skin.preview.primary};"></div>
              <div class="skin-preview-accent" style="background:${skin.preview.accent};"></div>
              <div class="skin-preview-secondary" style="background:${skin.preview.secondary};"></div>
            </div>
            <div class="skin-name">${skin.name}</div>
            <div class="skin-cost">${skin.cost === 0 ? 'Free' : skin.cost + ' pts'}</div>
            ${isActive ? '<div class="skin-active-badge">ACTIVE</div>' : ''}
            <div class="skin-actions">
              ${unlocked
                ? `<button class="btn btn-sm ${isActive ? 'btn-ghost' : 'btn-primary'}" onclick="selectSkin('${skin.id}')" ${isActive ? 'disabled' : ''}>${isActive ? 'Selected' : 'Select'}</button>`
                : needsTier2
                  ? `<button class="btn btn-sm btn-ghost" disabled>Tier 2 Only</button>`
                  : `<button class="btn btn-sm btn-accent" onclick="unlockSkin('${skin.id}')" ${!canAfford ? 'disabled' : ''}>${canAfford ? 'Unlock (' + skin.cost + ' pts)' : 'Need ' + skin.cost + ' pts'}</button>`
              }
              ${unlocked ? `<button class="btn btn-sm btn-accent" onclick="generateWithSkin('${skin.id}')">Generate</button>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  `).join('');
};

const selectSkin = async (skinId) => {
  if (!STATE.profile) return;
  const { error } = await sb.from('profiles').update({ active_skin: skinId }).eq('id', STATE.user.id);
  if (error) { toast('Failed to set skin.', 'error'); return; }
  STATE.profile.active_skin = skinId;
  renderVault();
  toast('Skin selected!', 'success');
};

const unlockSkin = async (skinId) => {
  const skin = SKINS.find(s => s.id === skinId);
  if (!skin || !STATE.profile) return;
  if (STATE.profile.points < skin.cost) { toast('Not enough points.', 'error'); return; }

  /* Deduct points */
  STATE.profile.points -= skin.cost;
  await sb.from('profiles').update({ points: STATE.profile.points }).eq('id', STATE.user.id);
  await sb.from('points_log').insert({ user_id: STATE.user.id, amount: -skin.cost, reason: 'Unlocked skin: ' + skin.name });

  /* Record unlock */
  await sb.from('vault_unlocks').insert({ user_id: STATE.user.id, skin_id: skinId });

  _userUnlocks.push(skinId);
  document.getElementById('pts-display').textContent = STATE.profile.points + ' pts';
  renderVault();
  toast(`${skin.name} unlocked!`, 'success');
};

const generateWithSkin = (skinId) => {
  const skin = SKINS.find(s => s.id === skinId);
  if (!skin || !STATE.currentQuiz) { toast('Open a quiz first.', 'error'); return; }

  /* Apply skin colors to quiz settings */
  STATE.currentQuiz.settings.color_primary = skin.preview.primary;
  STATE.currentQuiz.settings.color_secondary = skin.preview.secondary;
  STATE.currentQuiz.settings.color_accent = skin.preview.accent;
  STATE.currentQuiz.settings.color_bg = skin.preview.bg;
  STATE.currentQuiz.skin_id = skinId;
  STATE.currentQuiz.style_mode = 'skin';
  markDirty();

  showTab('quiz');
  renderQuizWorkspace();
  toast(`Skin "${skin.name}" applied! Generate codes to see it.`, 'success');
};
