-- Migration: Event Scheduling (end_date) and Dynamic Team Size (min_team_size, unbounded max_team_size)
-- Run this in your Supabase SQL Editor before using end_date, min_team_size, or max_team_size > 4.

BEGIN;

-- 1. Add end_date for multi-day event schedules (defaults to null -> single-day using date)
ALTER TABLE events
  ADD COLUMN IF NOT EXISTS end_date DATE;

-- 2. Remove hardcoded max_team_size <= 4 constraint and enforce positive integer >= 1
ALTER TABLE events
  DROP CONSTRAINT IF EXISTS events_max_team_size_check;

ALTER TABLE events
  ADD CONSTRAINT events_max_team_size_check CHECK (max_team_size >= 1);

-- 3. Add min_team_size column with validation constraints
ALTER TABLE events
  ADD COLUMN IF NOT EXISTS min_team_size INTEGER NOT NULL DEFAULT 1;

ALTER TABLE events
  DROP CONSTRAINT IF EXISTS events_min_team_size_check;

ALTER TABLE events
  ADD CONSTRAINT events_min_team_size_check CHECK (min_team_size >= 1 AND min_team_size <= max_team_size);

COMMIT;
