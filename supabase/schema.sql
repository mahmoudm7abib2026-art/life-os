-- تفعيل UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. الأهداف والتخطيط الشهري
CREATE TABLE goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL, -- 'personal', 'work', 'worship', 'health', 'finance'
  target_month text NOT NULL, -- مثال: '2026-12'
  progress int DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. المهام والعادات اليومية
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id uuid REFERENCES goals(id) ON DELETE SET NULL,
  title text NOT NULL,
  notes text,
  due_date timestamptz,
  priority int DEFAULT 2, -- 1: عالي, 2: متوسط, 3: منخفض
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  frequency text DEFAULT 'daily', -- 'daily', 'weekly'
  target_days_per_week int DEFAULT 7,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE habit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_id uuid NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  is_done boolean DEFAULT true
);

-- 3. الصلاة والعادات الإيمانية والصوم
CREATE TABLE prayer_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  prayer_name text NOT NULL, -- 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha'
  status text NOT NULL, -- 'on_time', 'in_mosque', 'late', 'missed'
  sunnah_done boolean DEFAULT false,
  adhkar_done boolean DEFAULT false
);

CREATE TABLE fasting_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fast_date date NOT NULL,
  fast_type text NOT NULL, -- 'ramadan', 'qada', 'mon_thu', 'white_days', 'arafah', 'other'
  status text DEFAULT 'completed', -- 'planned', 'completed', 'broken'
  notes text
);

-- 4. المصروفات والميزانية
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  amount numeric(12, 2) NOT NULL,
  category text NOT NULL,
  note text,
  tx_date timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL,
  monthly_limit numeric(12, 2) NOT NULL,
  month_key text NOT NULL -- '2026-12'
);

-- 5. الملاحظات واليوميات
CREATE TABLE notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text,
  content text NOT NULL,
  note_type text DEFAULT 'note', -- 'note', 'journal'
  mood text, -- لليوميات
  tags text, -- مفصولة بفاصلة لسهولة المزامنة
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. الصحة والتمارين
CREATE TABLE health_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  weight_kg numeric(5, 2),
  water_ml int DEFAULT 0,
  sleep_hours numeric(4, 2),
  workout_type text,
  workout_minutes int DEFAULT 0
);

-- تفعيل النشر لـ PowerSync
CREATE PUBLICATION powersync FOR ALL TABLES;
