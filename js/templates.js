/* ===== Quiz Template Definitions ===== */

/*
  Each template defines:
  - name, type, description
  - defaultSettings: pre-filled quiz settings
  - questions: array of question objects
    Each question: { type, title, subtitle, options[], ghl_selector, config }

  Question types:
  - EXPERT_CARD: image cards with expert photo header
  - IMAGE_2X2: 2×2 grid of image options
  - RANKED_3X2: 3-col × 2-row ranked grid
  - RANKED_3X3: 3-col × 3-row ranked grid
  - NUMBER: numeric input
  - ADDRESS: address fields (street, city, state, zip)
  - LEAD_CAPTURE: name, email, phone
*/

const QUESTION_TYPES = {
  EXPERT_CARD: 'EXPERT_CARD',
  IMAGE_2X2: 'IMAGE_2X2',
  RANKED_3X2: 'RANKED_3X2',
  RANKED_3X3: 'RANKED_3X3',
  NUMBER: 'NUMBER',
  ADDRESS: 'ADDRESS',
  LEAD_CAPTURE: 'LEAD_CAPTURE',
};

const TEMPLATES = {

  /* ---------- Realtor Quiz (16 Questions) ---------- */
  realtor: {
    name: 'Realtor Quiz',
    type: 'realtor',
    description: '16-question home buyer/seller quiz funnel for real estate agents.',
    questionCount: 16,
    defaultSettings: {
      agent_photo: '',
      agent_name: '',
      agent_title: 'Real Estate Expert',
      brokerage: '',
      logo_url: '',
      color_primary: '#00e5ff',
      color_secondary: '#1a1a2e',
      color_accent: '#ff6b35',
      color_bg: '#0a0f1a',
      terms_url: '',
      privacy_url: '',
      terms_selector: '',
    },
    questions: [
      { type: 'EXPERT_CARD', title: 'What best describes you?', subtitle: 'Select the option that fits your current situation.', options: ['First-Time Buyer', 'Looking to Upgrade', 'Downsizing', 'Investor'], ghl_selector: '', config: {} },
      { type: 'IMAGE_2X2', title: 'What type of home are you looking for?', subtitle: '', options: ['Single Family', 'Condo/Townhouse', 'Multi-Family', 'Land/Lot'], ghl_selector: '', config: { images: ['', '', '', ''] } },
      { type: 'EXPERT_CARD', title: 'How soon are you looking to move?', subtitle: '', options: ['ASAP', '1-3 Months', '3-6 Months', '6-12 Months', 'Just Exploring'], ghl_selector: '', config: {} },
      { type: 'RANKED_3X2', title: 'What matters most to you?', subtitle: 'Rank your top priorities.', options: ['Price', 'Location', 'Size', 'Schools', 'Commute', 'Amenities'], ghl_selector: '', config: {} },
      { type: 'NUMBER', title: 'What is your ideal budget?', subtitle: 'Enter your maximum budget.', options: [], ghl_selector: '', config: { prefix: '$', suffix: '', placeholder: '500000', min: 0, max: 10000000 } },
      { type: 'EXPERT_CARD', title: 'How many bedrooms do you need?', subtitle: '', options: ['1-2', '3', '4', '5+'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How many bathrooms?', subtitle: '', options: ['1', '2', '3', '4+'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Do you have a home to sell first?', subtitle: '', options: ['Yes', 'No', 'Maybe'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Are you pre-approved for a mortgage?', subtitle: '', options: ['Yes', 'No', 'In Progress', 'Paying Cash'], ghl_selector: '', config: {} },
      { type: 'IMAGE_2X2', title: 'What style of home do you prefer?', subtitle: '', options: ['Modern', 'Traditional', 'Farmhouse', 'Contemporary'], ghl_selector: '', config: { images: ['', '', '', ''] } },
      { type: 'EXPERT_CARD', title: 'Do you need a garage?', subtitle: '', options: ['Yes, 1-car', 'Yes, 2-car', 'Yes, 3+', 'No'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How important is a yard?', subtitle: '', options: ['Very Important', 'Somewhat', 'Not Important'], ghl_selector: '', config: {} },
      { type: 'RANKED_3X2', title: 'Which neighborhood features matter?', subtitle: '', options: ['Parks', 'Restaurants', 'Shopping', 'Quiet Streets', 'Public Transit', 'Nightlife'], ghl_selector: '', config: {} },
      { type: 'ADDRESS', title: 'What area are you searching in?', subtitle: 'Enter your preferred neighborhood or zip code.', options: [], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Would you like a market analysis?', subtitle: 'I can prepare a free personalized report.', options: ['Yes, please!', 'Maybe later'], ghl_selector: '', config: {} },
      { type: 'LEAD_CAPTURE', title: 'Get Your Personalized Results', subtitle: 'Enter your info and I\'ll send your customized report.', options: [], ghl_selector: '', config: { fields: ['first_name', 'last_name', 'email', 'phone'] } },
    ],
  },

  /* ---------- Product Reveal Quiz (7 Questions) ---------- */
  product_reveal: {
    name: 'Product Reveal',
    type: 'product_reveal',
    description: '7-question product recommendation quiz for e-commerce.',
    questionCount: 7,
    defaultSettings: {
      agent_photo: '',
      agent_name: '',
      agent_title: 'Product Specialist',
      brokerage: '',
      logo_url: '',
      color_primary: '#00e5ff',
      color_secondary: '#1a1a2e',
      color_accent: '#ff6b35',
      color_bg: '#0a0f1a',
      terms_url: '',
      privacy_url: '',
      terms_selector: '',
    },
    questions: [
      { type: 'EXPERT_CARD', title: 'What are you shopping for?', subtitle: 'Select the category that interests you.', options: ['Skincare', 'Supplements', 'Fitness Gear', 'Home & Kitchen'], ghl_selector: '', config: {} },
      { type: 'IMAGE_2X2', title: 'Which style appeals to you?', subtitle: '', options: ['Minimalist', 'Bold & Vibrant', 'Natural & Organic', 'Luxury'], ghl_selector: '', config: { images: ['', '', '', ''] } },
      { type: 'EXPERT_CARD', title: 'What is your budget range?', subtitle: '', options: ['Under $25', '$25-$50', '$50-$100', '$100+'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How often do you purchase?', subtitle: '', options: ['Weekly', 'Monthly', 'Quarterly', 'First Time'], ghl_selector: '', config: {} },
      { type: 'RANKED_3X2', title: 'What matters most in a product?', subtitle: '', options: ['Quality', 'Price', 'Brand', 'Reviews', 'Ingredients', 'Packaging'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Any allergies or sensitivities?', subtitle: '', options: ['None', 'Gluten-Free', 'Dairy-Free', 'Vegan', 'Other'], ghl_selector: '', config: {} },
      { type: 'LEAD_CAPTURE', title: 'Get Your Product Match', subtitle: 'Enter your info to see your personalized product recommendation.', options: [], ghl_selector: '', config: { fields: ['first_name', 'email', 'phone'] } },
    ],
  },

  /* ---------- Trip Wire Quiz (5 Questions) ---------- */
  trip_wire: {
    name: 'Trip Wire',
    type: 'trip_wire',
    description: '5-question tripwire quiz for low-ticket offers.',
    questionCount: 5,
    defaultSettings: {
      agent_photo: '',
      agent_name: '',
      agent_title: '',
      brokerage: '',
      logo_url: '',
      color_primary: '#00e5ff',
      color_secondary: '#1a1a2e',
      color_accent: '#ff6b35',
      color_bg: '#0a0f1a',
      terms_url: '',
      privacy_url: '',
      terms_selector: '',
    },
    questions: [
      { type: 'EXPERT_CARD', title: 'What is your biggest challenge?', subtitle: 'Pick the one that resonates most.', options: ['Not enough leads', 'Low conversion', 'No time', 'No strategy'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How long have you been in business?', subtitle: '', options: ['Just starting', '1-2 years', '3-5 years', '5+ years'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'What is your monthly revenue?', subtitle: '', options: ['Under $5k', '$5k-$10k', '$10k-$25k', '$25k+'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How much would you invest to solve this?', subtitle: '', options: ['Under $50', '$50-$100', '$100-$250', '$250+'], ghl_selector: '', config: {} },
      { type: 'LEAD_CAPTURE', title: 'Unlock Your Custom Solution', subtitle: 'Enter your info to get instant access.', options: [], ghl_selector: '', config: { fields: ['first_name', 'email', 'phone'] } },
    ],
  },

  /* ---------- Chiropractor Quiz (16 Questions) ---------- */
  chiropractor: {
    name: 'Chiropractor Quiz',
    type: 'chiropractor',
    description: '16-question patient intake quiz for chiropractic practices.',
    questionCount: 16,
    defaultSettings: {
      agent_photo: '',
      agent_name: '',
      agent_title: 'Chiropractic Specialist',
      brokerage: '',
      logo_url: '',
      color_primary: '#00e5ff',
      color_secondary: '#1a1a2e',
      color_accent: '#2ecc71',
      color_bg: '#0a0f1a',
      terms_url: '',
      privacy_url: '',
      terms_selector: '',
    },
    questions: [
      { type: 'EXPERT_CARD', title: 'What brings you in today?', subtitle: 'Select your primary concern.', options: ['Back Pain', 'Neck Pain', 'Headaches', 'Posture', 'Sports Injury', 'General Wellness'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How long have you had this issue?', subtitle: '', options: ['Less than a week', '1-4 weeks', '1-3 months', '3+ months', 'Years'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Rate your pain level (1-10)', subtitle: '', options: ['1-3 (Mild)', '4-6 (Moderate)', '7-8 (Severe)', '9-10 (Extreme)'], ghl_selector: '', config: {} },
      { type: 'IMAGE_2X2', title: 'Where is your pain located?', subtitle: 'Select the area.', options: ['Upper Back', 'Lower Back', 'Neck', 'Full Spine'], ghl_selector: '', config: { images: ['', '', '', ''] } },
      { type: 'EXPERT_CARD', title: 'Does the pain radiate?', subtitle: '', options: ['No', 'Down my leg(s)', 'Down my arm(s)', 'Across my shoulders'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'What makes it worse?', subtitle: '', options: ['Sitting', 'Standing', 'Bending', 'Lifting', 'Sleeping', 'Exercise'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Have you tried any treatments?', subtitle: '', options: ['None', 'Medication', 'Physical Therapy', 'Chiropractic', 'Massage', 'Surgery'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How active is your lifestyle?', subtitle: '', options: ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'What is your occupation type?', subtitle: '', options: ['Desk Job', 'Physical Labor', 'Healthcare', 'Retail/Service', 'Remote/Hybrid', 'Other'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How many hours per day do you sit?', subtitle: '', options: ['Less than 2', '2-4', '4-6', '6-8', '8+'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Do you exercise regularly?', subtitle: '', options: ['Daily', '3-5x/week', '1-2x/week', 'Rarely', 'Never'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Any previous injuries or surgeries?', subtitle: '', options: ['None', 'Back Surgery', 'Knee/Hip', 'Shoulder', 'Car Accident', 'Other'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How does pain affect your daily life?', subtitle: '', options: ['Not much', 'Some limitations', 'Significant impact', 'Can barely function'], ghl_selector: '', config: {} },
      { type: 'RANKED_3X3', title: 'What are your wellness goals?', subtitle: 'Rank in order of priority.', options: ['Pain Relief', 'Better Posture', 'More Mobility', 'Better Sleep', 'Injury Prevention', 'Stress Relief', 'Athletic Performance', 'Overall Health', 'Energy'], ghl_selector: '', config: {} },
      { type: 'ADDRESS', title: 'Your Location', subtitle: 'So we can find the nearest office.', options: [], ghl_selector: '', config: {} },
      { type: 'LEAD_CAPTURE', title: 'Book Your Free Consultation', subtitle: 'Enter your info and we\'ll reach out within 24 hours.', options: [], ghl_selector: '', config: { fields: ['first_name', 'last_name', 'email', 'phone'] } },
    ],
  },

  /* ---------- Open House Quiz (12 Questions) ---------- */
  open_house: {
    name: 'Open House',
    type: 'open_house',
    description: '12-question open house lead capture quiz for real estate agents.',
    questionCount: 12,
    defaultSettings: {
      agent_photo: '',
      agent_name: '',
      agent_title: 'Real Estate Agent',
      brokerage: '',
      logo_url: '',
      color_primary: '#00e5ff',
      color_secondary: '#1a1a2e',
      color_accent: '#ff6b35',
      color_bg: '#0a0f1a',
      terms_url: '',
      privacy_url: '',
      terms_selector: '',
    },
    questions: [
      { type: 'EXPERT_CARD', title: 'Welcome! What brings you to the open house?', subtitle: 'Select the option that fits best.', options: ['Actively Searching', 'Just Browsing', 'Neighbor / Curious', 'Investor'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Are you currently working with an agent?', subtitle: '', options: ['Yes', 'No', 'Not Sure'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How soon are you looking to buy?', subtitle: '', options: ['ASAP', '1-3 Months', '3-6 Months', '6+ Months', 'Just Exploring'], ghl_selector: '', config: {} },
      { type: 'IMAGE_2X2', title: 'What type of home interests you?', subtitle: '', options: ['Single Family', 'Condo / Townhome', 'Multi-Family', 'New Construction'], ghl_selector: '', config: { images: ['', '', '', ''] } },
      { type: 'NUMBER', title: 'What is your budget range?', subtitle: 'Enter your maximum budget.', options: [], ghl_selector: '', config: { prefix: '$', suffix: '', placeholder: '500000', min: 0, max: 10000000 } },
      { type: 'EXPERT_CARD', title: 'How many bedrooms do you need?', subtitle: '', options: ['1-2', '3', '4', '5+'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'How many bathrooms?', subtitle: '', options: ['1', '2', '3', '4+'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Do you have a home to sell?', subtitle: '', options: ['Yes', 'No', 'Maybe'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Are you pre-approved for a mortgage?', subtitle: '', options: ['Yes', 'No', 'In Progress', 'Paying Cash'], ghl_selector: '', config: {} },
      { type: 'RANKED_3X2', title: 'What matters most to you in a home?', subtitle: 'Rank your top priorities.', options: ['Price', 'Location', 'Size', 'Schools', 'Yard', 'Commute'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'What did you think of this property?', subtitle: 'Your honest feedback helps!', options: ['Love It!', 'Interested', 'Not For Me', 'Need More Info'], ghl_selector: '', config: {} },
      { type: 'LEAD_CAPTURE', title: 'Get Listing Updates & Similar Homes', subtitle: 'Enter your info and I\'ll send you matching listings.', options: [], ghl_selector: '', config: { fields: ['first_name', 'last_name', 'email', 'phone'] } },
    ],
  },

  /* ---------- Renter-to-Buyer Quiz (10 Questions) ---------- */
  renter_to_buyer: {
    name: 'Renter to Buyer',
    type: 'renter_to_buyer',
    description: '10-question quiz converting renters into home buyers.',
    questionCount: 10,
    defaultSettings: {
      agent_photo: '',
      agent_name: '',
      agent_title: 'Home Ownership Advisor',
      brokerage: '',
      logo_url: '',
      color_primary: '#00e5ff',
      color_secondary: '#1a1a2e',
      color_accent: '#2ecc71',
      color_bg: '#0a0f1a',
      terms_url: '',
      privacy_url: '',
      terms_selector: '',
    },
    questions: [
      { type: 'EXPERT_CARD', title: 'Are you currently renting?', subtitle: 'Let\'s see if you\'re ready to own.', options: ['Yes, Renting', 'Living with Family', 'Other Situation'], ghl_selector: '', config: {} },
      { type: 'NUMBER', title: 'How much do you pay in rent per month?', subtitle: '', options: [], ghl_selector: '', config: { prefix: '$', suffix: '/mo', placeholder: '1500', min: 0, max: 50000 } },
      { type: 'EXPERT_CARD', title: 'How long have you been renting?', subtitle: '', options: ['Less than 1 year', '1-2 years', '3-5 years', '5+ years'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Have you ever owned a home?', subtitle: '', options: ['No, First Time', 'Yes, Previously', 'Currently Own Another'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'What is holding you back from buying?', subtitle: 'Select the biggest barrier.', options: ['Down Payment', 'Credit Score', 'Not Sure Where to Start', 'Think I Can\'t Afford It', 'Haven\'t Found the Right Home', 'Nothing — Ready to Go!'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'Do you know your credit score range?', subtitle: '', options: ['Excellent (740+)', 'Good (670-739)', 'Fair (580-669)', 'Below 580', 'Not Sure'], ghl_selector: '', config: {} },
      { type: 'NUMBER', title: 'How much do you have saved for a down payment?', subtitle: '', options: [], ghl_selector: '', config: { prefix: '$', suffix: '', placeholder: '10000', min: 0, max: 1000000 } },
      { type: 'EXPERT_CARD', title: 'Did you know you may qualify for 0% down programs?', subtitle: 'Many first-time buyers do!', options: ['No, Tell Me More!', 'I\'ve Heard of Them', 'Already Looked Into It'], ghl_selector: '', config: {} },
      { type: 'EXPERT_CARD', title: 'When would you ideally like to stop renting?', subtitle: '', options: ['ASAP', '1-3 Months', '3-6 Months', '6-12 Months', 'Whenever I\'m Ready'], ghl_selector: '', config: {} },
      { type: 'LEAD_CAPTURE', title: 'Get Your Free Rent vs. Buy Analysis', subtitle: 'Enter your info and I\'ll show you how buying compares to renting.', options: [], ghl_selector: '', config: { fields: ['first_name', 'last_name', 'email', 'phone'] } },
    ],
  },

  /* ---------- Sandbox (Empty) ---------- */
  sandbox: {
    name: 'Sandbox',
    type: 'sandbox',
    description: 'Start from scratch. Add your own questions.',
    questionCount: 0,
    defaultSettings: {
      agent_photo: '',
      agent_name: '',
      agent_title: '',
      brokerage: '',
      logo_url: '',
      color_primary: '#00e5ff',
      color_secondary: '#1a1a2e',
      color_accent: '#ff6b35',
      color_bg: '#0a0f1a',
      terms_url: '',
      privacy_url: '',
      terms_selector: '',
    },
    questions: [],
  },
};

/* Return list of template keys for template picker */
const getTemplateList = () => {
  return Object.keys(TEMPLATES).map(key => ({
    key,
    ...TEMPLATES[key],
  }));
};
