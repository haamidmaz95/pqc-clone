/* ===== Snapshots ===== */

const SNAPSHOTS = [
  {
    id: 'quiz-survey-basic',
    name: 'Quiz Survey System — Basic',
    description: 'A pre-built GHL survey with all standard fields configured. Perfect starting point for any quiz funnel.',
    version: '1.0',
    installUrl: '#',
  },
  {
    id: 'quiz-survey-realtor',
    name: 'Quiz Survey System — Realtor',
    description: 'Complete realtor quiz survey with all 16 fields pre-mapped. Just add your branding and generate codes.',
    version: '1.0',
    installUrl: '#',
  },
  {
    id: 'quiz-survey-lead-gen',
    name: 'Quiz Survey System — Lead Gen',
    description: 'General lead generation quiz survey with optimized field structure for maximum conversion.',
    version: '1.0',
    installUrl: '#',
  },
];

const renderSnapshots = () => {
  const grid = document.getElementById('snapshots-grid');
  if (!grid) return;

  grid.innerHTML = SNAPSHOTS.map(snap => `
    <div class="snapshot-card">
      <div class="snapshot-icon">📦</div>
      <h4>${snap.name}</h4>
      <p>${snap.description}</p>
      <div class="snapshot-meta">
        <span class="snapshot-version">v${snap.version}</span>
      </div>
      <button class="btn btn-primary btn-full" onclick="installSnapshot('${snap.id}')">Install Snapshot</button>
    </div>
  `).join('');
};

const installSnapshot = (snapId) => {
  const snap = SNAPSHOTS.find(s => s.id === snapId);
  if (!snap) return;
  if (snap.installUrl === '#') {
    toast('Snapshot install URL coming soon.', 'info');
    return;
  }
  window.open(snap.installUrl, '_blank');
  toast('Opening snapshot installer...', 'success');
  awardPoints(5, 'Installed snapshot');
};
