-- Migration script for Team Registration and Google Sheet Mapping
-- Run this in your Supabase SQL Editor

-- 1. Add fields to events table
ALTER TABLE events
ADD COLUMN IF NOT EXISTS registration_type TEXT DEFAULT 'individual' CHECK (registration_type IN ('individual', 'team', 'both')),
ADD COLUMN IF NOT EXISTS max_team_size INTEGER DEFAULT 4 CHECK (max_team_size <= 4),
ADD COLUMN IF NOT EXISTS google_sheet_name TEXT,
ADD COLUMN IF NOT EXISTS google_sheet_gid TEXT;

-- 2. Add fields to event_registrations table
ALTER TABLE event_registrations
ADD COLUMN IF NOT EXISTS registration_type TEXT DEFAULT 'individual' CHECK (registration_type IN ('individual', 'team')),
ADD COLUMN IF NOT EXISTS team_id TEXT,
ADD COLUMN IF NOT EXISTS team_name TEXT,
ADD COLUMN IF NOT EXISTS is_team_leader BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS member_number INTEGER;
