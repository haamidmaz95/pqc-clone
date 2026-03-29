/* ===== Onboarding — 6-Step Walkthrough ===== */

let _onboardingStep = 0;

const ONBOARDING_STEPS = [
  {
    title: 'Welcome to PrettyQuizCodes!',
    content: `
      <h2>Welcome! 🎉</h2>
      <p>PrettyQuizCodes generates beautiful, copy-paste code that transforms your GHL survey forms into stunning quiz funnels.</p>
      <p>Let's walk through the basics in 6 quick steps. You'll earn points along the way!</p>
    `,
    points: 50,
  },
  {
    title: 'Sub-Accounts',
    content: `
      <h2>Step 1: Sub-Accounts</h2>
      <p>Sub-accounts let you organize quizzes by client or project. Each sub-account has its own GHL identifier and unique field selectors.</p>
      <p><strong>Tip:</strong> Create one sub-account per GHL sub-account for clean organization.</p>
    `,
    points: 25,
  },
  {
    title: 'Quiz Templates',
    content: `
      <h2>Step 2: Choose a Template</h2>
      <p>Start with a pre-built template like the Realtor Quiz (16 questions) or create a custom quiz from the Sandbox template.</p>
      <p>Templates give you a head start with pre-configured questions optimized for specific niches.</p>
    `,
    points: 10,
  },
  {
    title: 'Quiz Settings & GHL Selectors',
    content: `
      <h2>Step 3: Settings & Selectors</h2>
      <p>Fill in your branding details (agent photo, name, colors, logo) and map each question to its GHL field selector.</p>
      <p><strong>Important:</strong> GHL selectors are unique per sub-account. Find them by inspecting your GHL survey page.</p>
    `,
    points: 25,
  },
  {
    title: 'Generate & Deploy',
    content: `
      <h2>Step 4: Generate Codes</h2>
      <p>Click "Generate All Codes" to compile every question into paste-ready HTML/CSS/JS. Each question gets its own code block.</p>
      <p>Copy each code and paste it into the matching GHL survey step's Custom Code field.</p>
    `,
    points: 10,
  },
  {
    title: 'Vault, Library & More',
    content: `
      <h2>Step 5: Explore</h2>
      <p><strong>Vault:</strong> Unlock premium skins with your earned points to give quizzes unique visual themes.</p>
      <p><strong>Effects:</strong> Copy-paste effects like confetti, progress bars, and typing animations.</p>
      <p><strong>Library:</strong> Submit your quizzes to the community library — earn keys toward a free license for a friend!</p>
      <p>You're all set. Happy building!</p>
    `,
    points: 15,
  },
];

const startOnboarding = () => {
  _onboardingStep = 0;
  renderOnboardingStep();
  document.getElementById('onboarding-overlay').classList.add('active');
};

const renderOnboardingStep = () => {
  const step = ONBOARDING_STEPS[_onboardingStep];
  if (!step) return;

  const total = ONBOARDING_STEPS.length;
  const pct = ((_onboardingStep + 1) / total) * 100;

  document.getElementById('onboarding-progress-bar').style.width = pct + '%';
  document.getElementById('onboarding-step-content').innerHTML = step.content;
  document.getElementById('onboarding-pts').textContent = '+' + step.points + ' pts';

  const btn = document.getElementById('onboarding-next-btn');
  btn.textContent = _onboardingStep === total - 1 ? 'Finish' : 'Next';
};

const nextOnboardingStep = async () => {
  const step = ONBOARDING_STEPS[_onboardingStep];
  if (step) {
    await awardPoints(step.points, 'Onboarding step ' + (_onboardingStep + 1));
  }

  _onboardingStep++;
  if (_onboardingStep >= ONBOARDING_STEPS.length) {
    /* Complete */
    document.getElementById('onboarding-overlay').classList.remove('active');
    STATE.profile.onboarding_completed = true;
    await sb.from('profiles').update({ onboarding_completed: true }).eq('id', STATE.user.id);
    toast('Onboarding complete! You earned ' + POINTS_ONBOARDING.reduce((a, b) => a + b, 0) + ' points!', 'success');
    return;
  }

  renderOnboardingStep();
};

const replayOnboarding = () => {
  startOnboarding();
};

/* ---------- Deploy Guide ---------- */
const showDeployGuide = () => {
  const el = document.getElementById('deploy-guide-content');
  if (el) {
    el.innerHTML = `
      <div class="guide-steps">
        <div class="guide-step">
          <span class="guide-step-num">1</span>
          <div>
            <h4>Open Your GHL Survey</h4>
            <p>Go to Sites > Funnels/Websites > Select your funnel > Edit the survey page.</p>
          </div>
        </div>
        <div class="guide-step">
          <span class="guide-step-num">2</span>
          <div>
            <h4>Find Custom Code Fields</h4>
            <p>Click on a survey step > scroll to the Custom Code / Custom CSS section.</p>
          </div>
        </div>
        <div class="guide-step">
          <span class="guide-step-num">3</span>
          <div>
            <h4>Paste Question Code</h4>
            <p>Copy the generated code for Q1 and paste it into Step 1's Custom Code field. Repeat for each question.</p>
          </div>
        </div>
        <div class="guide-step">
          <span class="guide-step-num">4</span>
          <div>
            <h4>Add Loader Code</h4>
            <p>Paste the Loader Code into the survey's global Custom CSS field for a smooth loading experience.</p>
          </div>
        </div>
        <div class="guide-step">
          <span class="guide-step-num">5</span>
          <div>
            <h4>Publish & Test</h4>
            <p>Publish your funnel page and test in an incognito window. Hard refresh (Ctrl+Shift+R) if changes don't appear.</p>
          </div>
        </div>
      </div>
    `;
  }
  openGuide('deploy-guide-overlay');
};

/* ---------- Contributor Key Guide ---------- */
const showContributorGuide = () => {
  const el = document.getElementById('contributor-guide-content');
  if (el) {
    el.innerHTML = `
      <div class="guide-steps">
        <div class="guide-step">
          <span class="guide-step-num">1</span>
          <div>
            <h4>Build a Great Quiz</h4>
            <p>Create a quiz with fully configured settings and all questions mapped.</p>
          </div>
        </div>
        <div class="guide-step">
          <span class="guide-step-num">2</span>
          <div>
            <h4>Submit to Library</h4>
            <p>Go to the Library tab > click "Submit Quiz" > fill in the name and niche.</p>
          </div>
        </div>
        <div class="guide-step">
          <span class="guide-step-num">3</span>
          <div>
            <h4>Wait for Review</h4>
            <p>Our team reviews submissions within 24-48 hours. You'll see the status update in "My Submissions".</p>
          </div>
        </div>
        <div class="guide-step">
          <span class="guide-step-num">4</span>
          <div>
            <h4>Earn Keys</h4>
            <p>Each approved submission earns you one contributor key. Collect 10 keys to unlock a free license!</p>
          </div>
        </div>
      </div>
    `;
  }
  openGuide('contributor-guide-overlay');
};
