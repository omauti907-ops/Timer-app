/*
  # Flip Clock App - Initial Schema

  ## New Tables

  ### timers
  Stores active timer state per user so timers persist across tab closures/reopens.
  - `id` - Primary key
  - `user_id` - References auth.users
  - `end_time` - The absolute timestamp when the timer will reach zero
  - `duration_seconds` - Original timer duration set by user
  - `is_running` - Whether the timer is currently running
  - `updated_at` - Last updated time

  ### user_settings
  Stores per-user preferences: theme and clock format.
  - `user_id` - Unique per user
  - `theme` - Background theme name (default: 'black')
  - `use_24hr` - Whether to use 24-hour format (default: true)

  ## Security
  - RLS enabled on both tables
  - Users can only access their own rows
*/

CREATE TABLE IF NOT EXISTS timers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  end_time timestamptz,
  duration_seconds integer NOT NULL DEFAULT 0,
  is_running boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE timers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own timer"
  ON timers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own timer"
  ON timers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own timer"
  ON timers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own timer"
  ON timers FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS user_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  theme text NOT NULL DEFAULT 'black',
  use_24hr boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own settings"
  ON user_settings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings"
  ON user_settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings"
  ON user_settings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
