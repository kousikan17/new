-- 1. Create the new parent_events table
CREATE TABLE parent_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Add the proper foreign key to the events table
ALTER TABLE events ADD COLUMN parent_event_id UUID REFERENCES parent_events(id) ON DELETE SET NULL;

-- 3. Data Migration
-- We do not automatically create parent events from root events because "Web Design" is a normal event.
-- Currently:
-- - "Web Design" has category = null. It remains a normal event with parent_event_id = NULL.
-- - "sdv" has category = "Web Design". We will set parent_event_id = NULL since "Web Design" is not a true Parent Event.

-- (Optional) If we had true parent events in the events table, we would INSERT them into parent_events here.
-- Since we don't, we just leave parent_event_id as NULL for all existing events.
