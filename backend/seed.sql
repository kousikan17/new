-- Seed data for CTUG Association

-- Default Super Admin (password: admin123; change it before production).
-- bcrypt hash for "admin123".
INSERT INTO admins (name, email, password_hash, role, active)
VALUES ('Super Admin', 'admin@ctugassociation.org', '$2b$10$MTfVRwPczzqRzixbHCY5XuLhOtTlKcC/nzWyfv7MDOAdwUBdj4IA.', 'SUPER_ADMIN', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Seed Member Positions
INSERT INTO member_positions (title, display_order) VALUES
('President', 1),
('Vice President', 2),
('Secretary', 3),
('Joint Secretary', 4),
('Treasurer', 5),
('Technical Head', 6),
('Design Head', 7),
('PR Head', 8),
('Event Coordinator', 9)
ON CONFLICT (title) DO NOTHING;

-- Seed basic website pages
INSERT INTO pages (slug, heading, subtitle, description) VALUES
('home', 'Welcome to CTUG Association', 'Empowering students through technology', 'Join us to build, learn, and grow together.'),
('about', 'Who We Are', 'The technical heart of CTUG', 'We are a community of passionate developers and creators.'),
('contact', 'Contact Us', 'Get in Touch', 'Have questions? Reach out to our team.')
ON CONFLICT (slug) DO NOTHING;
