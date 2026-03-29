/* ===== FAQ ===== */

const FAQ_DATA = [
  {
    category: 'Getting Started',
    items: [
      { q: 'What is PrettyQuizCodes?', a: 'PrettyQuizCodes is a SaaS tool that generates copy-paste HTML/CSS/JS code to transform standard GoHighLevel (GHL) survey forms into beautifully branded, interactive quiz funnels. No coding knowledge required.' },
      { q: 'Do I need coding experience?', a: 'No. PrettyQuizCodes generates all the code for you. You simply fill in your branding details, customize questions, and click Generate. Then paste the code into your GHL survey\'s Custom Code fields.' },
      { q: 'How do I get started?', a: '1. Create a sub-account for your client or project. 2. Add a quiz using one of our templates. 3. Fill in your branding settings and GHL field selectors. 4. Click "Generate All Codes". 5. Paste each question\'s code into the corresponding GHL survey step.' },
    ],
  },
  {
    category: 'GHL Integration',
    items: [
      { q: 'What are GHL field selectors?', a: 'Field selectors are the unique HTML IDs that GHL assigns to each survey field. You can find them by inspecting the survey page in your browser. Each sub-account has unique selectors — never reuse selectors across accounts.' },
      { q: 'Where do I paste the generated code?', a: 'In GHL, go to your survey > click on a question step > scroll down to "Custom Code" or "Custom CSS/JS" fields. Paste the corresponding generated code there.' },
      { q: 'Why does my quiz not work after pasting?', a: 'Common issues: 1. Wrong GHL selector (double-check the field ID). 2. GHL caching — try hard refresh (Ctrl+Shift+R). 3. Code pasted in wrong field. 4. Survey not published yet.' },
      { q: 'What are the 8 compliance rules?', a: 'These are coding patterns required for GHL compatibility: arrow functions only, no IIFE, Q[N]_ prefixing, triple-dispatch events, init pattern, wildcard visibility, hide native fields, and unique selectors. All generated code follows these automatically.' },
    ],
  },
  {
    category: 'Templates & Quizzes',
    items: [
      { q: 'What templates are available?', a: 'Currently: Realtor (16 questions), Product Reveal (7 questions), Trip Wire (5 questions), Chiropractor (16 questions), and Sandbox (start from scratch). More templates are coming soon.' },
      { q: 'Can I customize templates?', a: 'Yes. Templates are starting points. You can add, remove, reorder questions, change question types, modify options, and adjust all branding settings.' },
      { q: 'What question types are supported?', a: 'Expert Card (option buttons with agent header), Image 2x2 (image grid), Ranked 3x2 and 3x3 (priority ranking grids), Number (numeric input), Address (street/city/state/zip), and Lead Capture (name/email/phone with terms checkbox).' },
    ],
  },
  {
    category: 'Vault & Skins',
    items: [
      { q: 'What are skins?', a: 'Skins are pre-designed color themes you can apply to your quiz. Instead of manually setting brand colors, select a skin and generate — the skin\'s colors are applied to all generated code.' },
      { q: 'How do I earn points?', a: 'Points are earned by: completing onboarding steps, creating sub-accounts, creating quizzes, generating codes, submitting to the community library, and more.' },
      { q: 'What is Tier 2?', a: 'Tier 2 is a premium upgrade that unlocks landing page code generation, webpage code generation, and exclusive Tier 2 vault skins. One-time purchase, lifetime access.' },
    ],
  },
  {
    category: 'Community Library',
    items: [
      { q: 'How does the community library work?', a: 'Users can submit their quiz configurations for review. Once approved, the template becomes available to all users. The contributor earns a key for each approved submission.' },
      { q: 'What are contributor keys?', a: 'Each approved library submission earns you one key. Collect 10 keys and you can redeem a free license for a friend or colleague.' },
      { q: 'How long does review take?', a: 'Most submissions are reviewed within 24-48 hours. You\'ll see the status update in your "My Submissions" section.' },
    ],
  },
  {
    category: 'Account & Billing',
    items: [
      { q: 'How does licensing work?', a: 'PrettyQuizCodes uses a license key system. After purchase, you receive a key that activates your account. One key = one account, lifetime access.' },
      { q: 'Can I use this for multiple clients?', a: 'Yes! That\'s what sub-accounts are for. Create a sub-account for each client, and manage all their quizzes from one workspace.' },
      { q: 'Is there a refund policy?', a: 'Please contact support for refund requests. Since this is a digital product with instant access, refunds are handled on a case-by-case basis.' },
    ],
  },
];

const renderFAQ = () => {
  const el = document.getElementById('faq-list');
  if (!el) return;

  el.innerHTML = FAQ_DATA.map((cat, ci) => `
    <div class="faq-category">
      <h3 class="faq-cat-title">${cat.category}</h3>
      ${cat.items.map((item, qi) => `
        <div class="faq-item">
          <div class="faq-question" onclick="toggleFaqItem('faq-${ci}-${qi}')">
            <span>${item.q}</span>
            <span class="accordion-arrow">▼</span>
          </div>
          <div class="faq-answer" id="faq-${ci}-${qi}">
            <p>${item.a}</p>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('');
};

const toggleFaqItem = (id) => {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('active');
};
