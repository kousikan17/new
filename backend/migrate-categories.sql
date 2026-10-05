BEGIN;

CREATE TABLE event_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_event_categories_active_order ON event_categories (is_active, display_order);

ALTER TABLE events ADD COLUMN category_id UUID REFERENCES event_categories(id);

-- Insert existing distinct categories from events
INSERT INTO event_categories (name, slug)
SELECT DISTINCT category, LOWER(REGEXP_REPLACE(category, '[^a-zA-Z0-9]+', '-', 'g'))
FROM events
WHERE category IS NOT NULL AND category != '';

-- Update events with the new category_id
UPDATE events e
SET category_id = c.id
FROM event_categories c
WHERE e.category = c.name;

-- Note: We are keeping the old 'category' column for backward compatibility 
-- in case it's used elsewhere, but new development will use category_id.

COMMIT;
