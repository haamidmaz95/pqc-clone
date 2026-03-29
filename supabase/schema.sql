-- ===== PrettyQuizCodes — Full Supabase Schema =====
-- Run this in your Supabase SQL Editor

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  license_key TEXT,
  license_active BOOLEAN DEFAULT false,
  tier TEXT DEFAULT 'tier1' CHECK (tier IN ('tier1', 'tier2')),
  points INTEGER DEFAULT 0,
  active_skin TEXT DEFAULT 'default',
  is_admin BOOLEAN DEFAULT false,
  onboarding_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Sub-Accounts
CREATE TABLE IF NOT EXISTS sub_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  ghl_identifier TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Quizzes
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_account_id UUID NOT NULL REFERENCES sub_accounts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  template_type TEXT NOT NULL,
  style_mode TEXT DEFAULT 'brand',
  skin_id TEXT DEFAULT 'default',
  settings JSONB DEFAULT '{}',
  questions JSONB DEFAULT '[]',
  generated_codes JSONB DEFAULT '{}',
  loader_code TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Vault Unlocks
CREATE TABLE IF NOT EXISTS vault_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skin_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, skin_id)
);

-- 5. Library Submissions
CREATE TABLE IF NOT EXISTS library_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quiz_name TEXT NOT NULL,
  niche TEXT NOT NULL,
  template_data JSONB NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewer_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Library Templates (approved community templates)
CREATE TABLE IF NOT EXISTS library_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES library_submissions(id),
  contributor_id UUID REFERENCES profiles(id),
  name TEXT NOT NULL,
  niche TEXT NOT NULL,
  template_data JSONB NOT NULL,
  downloads INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Contributor Keys
CREATE TABLE IF NOT EXISTS contributor_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  earned_from UUID REFERENCES library_submissions(id),
  redeemed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Points Log
CREATE TABLE IF NOT EXISTS points_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ===== Indexes =====
CREATE INDEX IF NOT EXISTS idx_sub_accounts_user ON sub_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_sub_account ON quizzes(sub_account_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_user ON quizzes(user_id);
CREATE INDEX IF NOT EXISTS idx_vault_unlocks_user ON vault_unlocks(user_id);
CREATE INDEX IF NOT EXISTS idx_library_submissions_user ON library_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_library_submissions_status ON library_submissions(status);
CREATE INDEX IF NOT EXISTS idx_contributor_keys_user ON contributor_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_points_log_user ON points_log(user_id);

-- ===== Row Level Security =====
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sub_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE vault_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE library_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributor_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_log ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Sub-Accounts: users CRUD their own
CREATE POLICY "Users read own sub_accounts" ON sub_accounts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own sub_accounts" ON sub_accounts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own sub_accounts" ON sub_accounts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own sub_accounts" ON sub_accounts FOR DELETE USING (auth.uid() = user_id);

-- Quizzes: users CRUD their own
CREATE POLICY "Users read own quizzes" ON quizzes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own quizzes" ON quizzes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own quizzes" ON quizzes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own quizzes" ON quizzes FOR DELETE USING (auth.uid() = user_id);

-- Vault Unlocks: users CRUD their own
CREATE POLICY "Users read own vault_unlocks" ON vault_unlocks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own vault_unlocks" ON vault_unlocks FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Library Submissions: users read own, admins read all
CREATE POLICY "Users read own submissions" ON library_submissions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own submissions" ON library_submissions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins read all submissions" ON library_submissions FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Admins update submissions" ON library_submissions FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Library Templates: all authenticated users can read
CREATE POLICY "All users read library_templates" ON library_templates FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins insert library_templates" ON library_templates FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Contributor Keys: users read own
CREATE POLICY "Users read own keys" ON contributor_keys FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System insert keys" ON contributor_keys FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Points Log: users read own
CREATE POLICY "Users read own points_log" ON points_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own points_log" ON points_log FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ===== Trigger: Auto-update updated_at on quizzes =====
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER quizzes_updated_at
  BEFORE UPDATE ON quizzes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===== Trigger: Auto-create profile on signup =====
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
