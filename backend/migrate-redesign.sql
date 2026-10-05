BEGIN;

-- Add custom_fields JSONB column to events table to store the field definitions
ALTER TABLE events ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '[]'::jsonb;

-- Add custom_fields JSONB to store answers, and members JSONB to store horizontal team data
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS custom_fields JSONB DEFAULT '{}'::jsonb;
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS members JSONB DEFAULT '[]'::jsonb;

-- Migrate existing horizontal/team data into the single-row JSON format
-- For teams: aggregate members by team_id. The primary ID will be the one with member_number = 1 (or the leader)
WITH team_agg AS (
    SELECT 
        team_id,
        jsonb_agg(
            jsonb_build_object(
                'student_name', student_name,
                'email', email,
                'phone', phone,
                'student_id', student_id,
                'department', department,
                'academic_year', academic_year,
                'is_team_leader', is_team_leader
            ) ORDER BY member_number
        ) as all_members,
        (array_agg(id ORDER BY id))[1] as primary_id
    FROM event_registrations
    WHERE registration_type = 'team' AND team_id IS NOT NULL
    GROUP BY team_id
)
UPDATE event_registrations er
SET members = ta.all_members
FROM team_agg ta
WHERE er.id = ta.primary_id;

-- Delete the duplicated member rows (preserving only the primary row for each team)
DELETE FROM event_registrations
WHERE registration_type = 'team' 
  AND team_id IS NOT NULL 
  AND id NOT IN (
      SELECT (array_agg(id ORDER BY id))[1]
      FROM event_registrations 
      WHERE registration_type = 'team' AND team_id IS NOT NULL 
      GROUP BY team_id
  );

-- For existing individual registrations, populate the members array with themselves to standardize the data structure
UPDATE event_registrations
SET members = jsonb_build_array(
    jsonb_build_object(
        'student_name', student_name,
        'email', email,
        'phone', phone,
        'student_id', student_id,
        'department', department,
        'academic_year', academic_year,
        'is_team_leader', true
    )
)
WHERE registration_type = 'individual' AND jsonb_array_length(members) = 0;

-- Optionally, drop the obsolete columns (but we can leave them for extreme safety if preferred)
ALTER TABLE event_registrations 
DROP COLUMN IF EXISTS team_id,
DROP COLUMN IF EXISTS is_team_leader,
DROP COLUMN IF EXISTS member_number;

COMMIT;
