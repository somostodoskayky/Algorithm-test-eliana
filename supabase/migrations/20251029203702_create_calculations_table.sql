/*
  # Cash Minimizer Calculations Table

  1. New Tables
    - `calculations`
      - `id` (uuid, primary key) - Unique identifier for each calculation
      - `target_amount` (numeric) - The original amount to be paid
      - `payment_amount` (numeric) - The optimal payment amount chosen
      - `change_amount` (numeric) - The change returned
      - `payment_breakdown` (jsonb) - Breakdown of bills/coins in payment
      - `change_breakdown` (jsonb) - Breakdown of bills/coins in change
      - `total_bills_coins` (integer) - Total number of bills/coins exchanged
      - `is_optimal` (boolean) - Whether an optimal solution was found
      - `denominations_used` (jsonb) - Array of denominations used in calculation
      - `created_at` (timestamptz) - Timestamp when calculation was performed

  2. Security
    - Enable RLS on `calculations` table
    - Add policy for public read access (this is a demo app)
    - Add policy for public insert access (this is a demo app)

  3. Indexes
    - Index on created_at for efficient history queries
    - Index on target_amount for amount-based searches
*/

-- Create calculations table
CREATE TABLE IF NOT EXISTS calculations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_amount numeric(10, 2) NOT NULL,
  payment_amount numeric(10, 2) NOT NULL,
  change_amount numeric(10, 2) NOT NULL DEFAULT 0,
  payment_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  change_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  total_bills_coins integer NOT NULL DEFAULT 0,
  is_optimal boolean NOT NULL DEFAULT true,
  denominations_used jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE calculations ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (demo app)
CREATE POLICY "Anyone can view calculations"
  ON calculations
  FOR SELECT
  TO anon
  USING (true);

-- Create policy for public insert access (demo app)
CREATE POLICY "Anyone can create calculations"
  ON calculations
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_calculations_created_at 
  ON calculations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_calculations_target_amount 
  ON calculations(target_amount);
