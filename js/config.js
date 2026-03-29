/* ===== Supabase Configuration ===== */
/* Replace these with your Supabase project credentials */

const SUPABASE_URL = 'https://qzvyzezxyryieyrpqeoz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6dnl6ZXp4eXJ5aWV5cnBxZW96Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3OTIxOTIsImV4cCI6MjA5MDM2ODE5Mn0.u4p1BJuvX4nHShuGJU4-cwjJN7xmytJCBMeN9eV624U';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* App constants */
const APP_NAME = 'PrettyQuizCodes';
const APP_VERSION = '1.0.0';
const AUTOSAVE_DELAY = 2000;
const POINTS_ONBOARDING = [50, 25, 10, 25, 10, 15]; // per step
