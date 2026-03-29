/* ===== Auth — Login, Register, Password Reset, License Gate ===== */

let authMode = 'login'; // 'login' | 'register'

const toggleAuthMode = () => {
  authMode = authMode === 'login' ? 'register' : 'login';
  document.getElementById('auth-title').textContent = authMode === 'login' ? 'Sign In' : 'Create Account';
  document.getElementById('auth-submit-btn').textContent = authMode === 'login' ? 'Sign In' : 'Create Account';
  document.getElementById('auth-toggle-text').innerHTML = authMode === 'login'
    ? 'Don\'t have an account? <a href="#" onclick="toggleAuthMode()">Sign up</a>'
    : 'Already have an account? <a href="#" onclick="toggleAuthMode()">Sign in</a>';
  document.getElementById('auth-error').textContent = '';
};

const handleAuth = async () => {
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  const errEl = document.getElementById('auth-error');
  errEl.textContent = '';

  if (!email || !password) { errEl.textContent = 'Email and password are required.'; return; }
  if (password.length < 6) { errEl.textContent = 'Password must be at least 6 characters.'; return; }

  const btn = document.getElementById('auth-submit-btn');
  btn.disabled = true;
  btn.textContent = authMode === 'login' ? 'Signing in...' : 'Creating account...';

  try {
    let result;
    if (authMode === 'login') {
      result = await sb.auth.signInWithPassword({ email, password });
    } else {
      result = await sb.auth.signUp({ email, password });
    }

    if (result.error) throw result.error;

    if (authMode === 'register') {
      /* Create profile row */
      const { error: profErr } = await sb.from('profiles').insert({
        id: result.data.user.id,
        email: email,
        display_name: email,
        license_active: false,
        tier: 'tier1',
        points: 0,
        active_skin: 'default',
        is_admin: false,
        onboarding_completed: false,
      });
      if (profErr && profErr.code !== '23505') console.error(profErr); // ignore duplicate
    }
  } catch (e) {
    errEl.textContent = e.message || 'Authentication failed.';
    btn.disabled = false;
    btn.textContent = authMode === 'login' ? 'Sign In' : 'Create Account';
  }
};

const sendPasswordReset = async () => {
  const email = document.getElementById('auth-email').value.trim();
  if (!email) { document.getElementById('auth-error').textContent = 'Enter your email first.'; return; }
  const { error } = await sb.auth.resetPasswordForEmail(email);
  if (error) { document.getElementById('auth-error').textContent = error.message; return; }
  toast('Password reset email sent!', 'success');
};

const handleLogout = async () => {
  await sb.auth.signOut();
  STATE.user = null;
  STATE.profile = null;
  STATE.subAccounts = [];
  STATE.currentSaId = null;
  STATE.currentQuizId = null;
  STATE.currentQuiz = null;
  showScreen('auth-screen');
};

/* ---------- License Gate ---------- */
const checkLicenseAgain = async () => {
  const { data } = await sb.from('profiles').select('license_active').eq('id', STATE.user.id).single();
  if (data && data.license_active) {
    STATE.profile.license_active = true;
    enterWorkspace();
  } else {
    document.getElementById('license-error').textContent = 'License not yet active. Contact support or enter your key.';
  }
};

const saveLicense = async () => {
  const key = document.getElementById('license-key-input').value.trim();
  if (!key) { toast('Enter a license key.', 'error'); return; }

  const { error } = await sb.from('profiles').update({
    license_key: key,
    license_active: true,
  }).eq('id', STATE.user.id);

  if (error) { toast('Failed to save license.', 'error'); return; }
  STATE.profile.license_active = true;
  STATE.profile.license_key = key;
  closeModal('modal-manage-license');
  enterWorkspace();
};

const saveNewPassword = async () => {
  const pw = document.getElementById('new-password-input').value;
  if (!pw || pw.length < 6) { toast('Password must be at least 6 characters.', 'error'); return; }
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) { toast(error.message, 'error'); return; }
  toast('Password updated!', 'success');
  closeModal('modal-reset-password');
};

/* ---------- Auth State Listener ---------- */
const initAuth = () => {
  sb.auth.onAuthStateChange(async (event, session) => {
    if (session && session.user) {
      STATE.user = session.user;

      /* Load profile */
      const { data: profile } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
      if (!profile) {
        /* Profile missing — create it */
        await sb.from('profiles').insert({
          id: session.user.id,
          email: session.user.email,
          display_name: session.user.email,
          license_active: false,
          tier: 'tier1',
          points: 0,
          active_skin: 'default',
          is_admin: false,
          onboarding_completed: false,
        });
        const { data: p2 } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
        STATE.profile = p2;
      } else {
        STATE.profile = profile;
      }

      /* Check license */
      if (!STATE.profile.license_active) {
        showScreen('license-screen');
      } else {
        enterWorkspace();
      }
    } else {
      showScreen('auth-screen');
    }
  });
};

const enterWorkspace = async () => {
  showScreen('app');
  document.getElementById('user-email-display').textContent = STATE.profile.email;
  document.getElementById('pts-display').textContent = STATE.profile.points + ' pts';

  await loadUserData();
  showTab('dashboard');

  if (!STATE.profile.onboarding_completed) {
    setTimeout(() => startOnboarding(), 500);
  }
};
