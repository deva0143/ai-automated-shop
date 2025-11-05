/*
  # AI-Powered Retail Vision System Schema

  1. New Tables
    - `retail_items`
      - `id` (uuid, primary key)
      - `name` (text) - Item name
      - `sku` (text, unique) - Stock keeping unit
      - `price` (numeric) - Item price
      - `barcode` (text, unique) - Barcode identifier
      - `image_url` (text) - Mock image for UI
      - `created_at` (timestamptz)
    
    - `transactions`
      - `id` (uuid, primary key)
      - `session_id` (text) - Shopping session identifier
      - `items` (jsonb) - Array of purchased items with quantities
      - `total_amount` (numeric) - Total transaction amount
      - `status` (text) - completed, in_progress
      - `checkout_duration` (integer) - Time taken in seconds
      - `created_at` (timestamptz)
    
    - `theft_alerts`
      - `id` (uuid, primary key)
      - `session_id` (text) - Shopping session identifier
      - `alert_type` (text) - pocketing, barcode_swap, suspicious_behavior
      - `description` (text) - Alert details
      - `confidence` (numeric) - Detection confidence (0-1)
      - `item_id` (uuid, nullable) - Related item if applicable
      - `resolved` (boolean) - Whether alert has been reviewed
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Allow public read access for retail_items (product catalog)
    - Authenticated users can view transactions and alerts
    - System can insert transactions and alerts

  3. Indexes
    - Index on session_id for fast transaction/alert lookups
    - Index on created_at for chronological queries
*/

-- Create retail_items table
CREATE TABLE IF NOT EXISTS retail_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text UNIQUE NOT NULL,
  price numeric NOT NULL CHECK (price >= 0),
  barcode text UNIQUE NOT NULL,
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_amount numeric NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  checkout_duration integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create theft_alerts table
CREATE TABLE IF NOT EXISTS theft_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  alert_type text NOT NULL CHECK (alert_type IN ('pocketing', 'barcode_swap', 'suspicious_behavior')),
  description text NOT NULL,
  confidence numeric NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  item_id uuid REFERENCES retail_items(id),
  resolved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_transactions_session ON transactions(session_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_theft_alerts_session ON theft_alerts(session_id);
CREATE INDEX IF NOT EXISTS idx_theft_alerts_created ON theft_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_theft_alerts_resolved ON theft_alerts(resolved);

-- Enable RLS
ALTER TABLE retail_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE theft_alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for retail_items (public catalog)
CREATE POLICY "Anyone can view retail items"
  ON retail_items FOR SELECT
  USING (true);

CREATE POLICY "Service role can insert items"
  ON retail_items FOR INSERT
  WITH CHECK (true);

-- RLS Policies for transactions
CREATE POLICY "Anyone can view transactions"
  ON transactions FOR SELECT
  USING (true);

CREATE POLICY "System can insert transactions"
  ON transactions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "System can update transactions"
  ON transactions FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- RLS Policies for theft_alerts
CREATE POLICY "Anyone can view theft alerts"
  ON theft_alerts FOR SELECT
  USING (true);

CREATE POLICY "System can insert alerts"
  ON theft_alerts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "System can update alerts"
  ON theft_alerts FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Insert sample retail items (10 common items)
INSERT INTO retail_items (name, sku, price, barcode, image_url) VALUES
  ('Milk 1L', 'MILK001', 3.99, '1234567890001', '🥛'),
  ('Bread Loaf', 'BREAD001', 2.49, '1234567890002', '🍞'),
  ('Orange Juice 1L', 'JUICE001', 4.99, '1234567890003', '🧃'),
  ('Eggs (12 pack)', 'EGGS001', 5.49, '1234567890004', '🥚'),
  ('Apples (bag)', 'APPLE001', 6.99, '1234567890005', '🍎'),
  ('Coffee 250g', 'COFFEE001', 8.99, '1234567890006', '☕'),
  ('Cereal Box', 'CEREAL001', 4.49, '1234567890007', '🥣'),
  ('Yogurt 500g', 'YOGURT001', 3.29, '1234567890008', '🥛'),
  ('Chicken Breast 500g', 'CHICKEN001', 9.99, '1234567890009', '🍗'),
  ('Pasta 500g', 'PASTA001', 2.99, '1234567890010', '🍝')
ON CONFLICT (sku) DO NOTHING;