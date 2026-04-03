-- Drop and recreate (run this in Supabase SQL Editor)
DROP TABLE IF EXISTS trades;
DROP TABLE IF EXISTS daily_journal;

CREATE TABLE trades (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date          DATE NOT NULL,
  symbol        TEXT NOT NULL,
  direction     TEXT NOT NULL CHECK (direction IN ('LONG', 'SHORT')),
  entry_price   NUMERIC NOT NULL,
  exit_price    NUMERIC,
  target_price  NUMERIC,
  sl_price      NUMERIC,
  quantity      NUMERIC NOT NULL,
  pips_target   NUMERIC,
  pips_sl       NUMERIC,
  timeframe     TEXT,
  trade_logic   TEXT,
  chart_image   TEXT,
  emotions      TEXT,
  pnl           NUMERIC,
  rr            NUMERIC,
  status        TEXT DEFAULT 'WIN' CHECK (status IN ('WIN', 'LOSS')),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE daily_journal (
  id                UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date              DATE NOT NULL UNIQUE,
  pre_market        TEXT,
  post_market       TEXT,
  market_condition  TEXT,
  mood              TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE trades DISABLE ROW LEVEL SECURITY;
ALTER TABLE daily_journal DISABLE ROW LEVEL SECURITY;

INSERT INTO storage.buckets (id, name, public)
VALUES ('screenshots', 'screenshots', true)
ON CONFLICT (id) DO NOTHING;
