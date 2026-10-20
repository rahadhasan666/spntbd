-- Scout Protective Network (SPN) Database Schema
-- Normalized PostgreSQL DDL

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Roles
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Permissions
CREATE TABLE IF NOT EXISTS permissions (
  id SERIAL PRIMARY KEY,
  code VARCHAR(100) UNIQUE NOT NULL,
  description TEXT NOT NULL,
  module VARCHAR(50) NOT NULL
);

-- 3. Role Permissions
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INT REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- 4. Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  mfa_enabled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. User Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  preferred_name VARCHAR(100),
  phone VARCHAR(50),
  date_of_birth DATE,
  gender VARCHAR(30),
  address_line TEXT,
  city VARCHAR(100),
  division VARCHAR(100),
  district VARCHAR(100),
  thana_upazila VARCHAR(100),
  country VARCHAR(100) DEFAULT 'Bangladesh',
  scout_unit VARCHAR(200),
  bs_id VARCHAR(100),
  education_level VARCHAR(100),
  is_protinidhi BOOLEAN DEFAULT FALSE,
  emergency_contact_name VARCHAR(150),
  emergency_contact_phone VARCHAR(50),
  blood_group VARCHAR(10),
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. User Roles
CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role_id INT REFERENCES roles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

-- 7. Chapters
CREATE TABLE IF NOT EXISTS chapters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(150) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  country VARCHAR(100) DEFAULT 'Bangladesh',
  region VARCHAR(100) NOT NULL,
  division VARCHAR(100),
  meeting_hub_address TEXT NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  status VARCHAR(30) DEFAULT 'active',
  established_year INT DEFAULT 2024,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Chapter Members
CREATE TABLE IF NOT EXISTS chapter_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chapter_id UUID REFERENCES chapters(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role_in_chapter VARCHAR(50) DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(chapter_id, user_id)
);

-- 9. Membership Categories
CREATE TABLE IF NOT EXISTS membership_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  age_min INT NOT NULL,
  age_max INT NOT NULL,
  annual_dues_bdt NUMERIC(10,2) DEFAULT 0.00,
  description TEXT NOT NULL
);

-- 10. Memberships
CREATE TABLE IF NOT EXISTS memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id_code VARCHAR(50) UNIQUE NOT NULL,
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  category_id INT REFERENCES membership_categories(id),
  chapter_id UUID REFERENCES chapters(id),
  status VARCHAR(30) DEFAULT 'active',
  valid_from DATE NOT NULL,
  valid_until DATE NOT NULL,
  qr_code_data TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Membership Applications
CREATE TABLE IF NOT EXISTS membership_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category_id INT REFERENCES membership_categories(id),
  chapter_id UUID REFERENCES chapters(id),
  status VARCHAR(50) DEFAULT 'submitted', -- draft, submitted, under_review, additional_information_required, approved, rejected, withdrawn
  documents_json JSONB DEFAULT '{}'::jsonb,
  guardian_consent_status VARCHAR(50) DEFAULT 'not_applicable',
  guardian_name VARCHAR(150),
  guardian_email VARCHAR(255),
  guardian_phone VARCHAR(50),
  review_notes TEXT,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Guardianships
CREATE TABLE IF NOT EXISTS guardianships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guardian_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  minor_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  relationship VARCHAR(50) NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  consent_given_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guardian_user_id, minor_user_id)
);

-- 13. Events
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(50) NOT NULL,
  chapter_id UUID REFERENCES chapters(id),
  location_name VARCHAR(255) NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  capacity INT NOT NULL,
  registered_count INT DEFAULT 0,
  registration_deadline TIMESTAMPTZ NOT NULL,
  requires_guardian_consent BOOLEAN DEFAULT FALSE,
  risk_assessment_status VARCHAR(50) DEFAULT 'approved',
  description TEXT NOT NULL,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Event Registrations
CREATE TABLE IF NOT EXISTS event_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'registered', -- registered, waitlisted, checked_in, cancelled
  qr_ticket_code VARCHAR(100) UNIQUE NOT NULL,
  emergency_phone_snapshot VARCHAR(50),
  guardian_consent_status VARCHAR(50) DEFAULT 'not_required',
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  checked_in_at TIMESTAMPTZ,
  UNIQUE(event_id, user_id)
);

-- 15. Courses
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  summary TEXT NOT NULL,
  min_passing_score INT DEFAULT 80,
  category VARCHAR(100) NOT NULL,
  estimated_hours INT DEFAULT 4,
  is_mandatory_safeguarding BOOLEAN DEFAULT FALSE,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. Lessons
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  order_index INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content_markdown TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. Quizzes
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options_json JSONB NOT NULL,
  correct_index INT NOT NULL,
  order_index INT NOT NULL
);

-- 18. Enrollments
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'in_progress', -- in_progress, completed
  quiz_score INT,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, course_id)
);

-- 19. Certificates
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  certificate_code VARCHAR(50) UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  issue_date DATE NOT NULL,
  expiry_date DATE,
  verification_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 20. Awards
CREATE TABLE IF NOT EXISTS awards (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  badge_icon VARCHAR(50) NOT NULL,
  criteria TEXT NOT NULL,
  required_hours INT DEFAULT 0
);

-- 21. Achievements
CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  award_id INT REFERENCES awards(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'pending', -- pending, approved, rejected
  evidence_notes TEXT,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 22. Service Records
CREATE TABLE IF NOT EXISTS service_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  activity_title VARCHAR(255) NOT NULL,
  hours NUMERIC(6,2) NOT NULL,
  date_performed DATE NOT NULL,
  supervisor_name VARCHAR(150),
  is_verified BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 23. Volunteer Opportunities
CREATE TABLE IF NOT EXISTS volunteer_opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  role_type VARCHAR(100) NOT NULL,
  chapter_id UUID REFERENCES chapters(id),
  requirements TEXT NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(30) DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 24. Volunteer Assignments
CREATE TABLE IF NOT EXISTS volunteer_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  opportunity_id UUID REFERENCES volunteer_opportunities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 25. Articles (CMS)
CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(50) DEFAULT 'news',
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  author_name VARCHAR(100) NOT NULL,
  status VARCHAR(30) DEFAULT 'published',
  cover_image_url TEXT,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 26. Policies
CREATE TABLE IF NOT EXISTS policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(100) NOT NULL,
  version VARCHAR(20) DEFAULT '1.0',
  summary TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  requires_acknowledgment BOOLEAN DEFAULT FALSE,
  effective_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 27. Policy Acknowledgments
CREATE TABLE IF NOT EXISTS policy_acknowledgments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  policy_id UUID REFERENCES policies(id) ON DELETE CASCADE,
  acknowledged_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address VARCHAR(50),
  UNIQUE(user_id, policy_id)
);

-- 28. Safeguarding Cases (Strictly isolated sensitive data)
CREATE TABLE IF NOT EXISTS safeguarding_cases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_reference VARCHAR(50) UNIQUE NOT NULL,
  reporter_type VARCHAR(30) NOT NULL, -- anonymous, member, guardian, leader
  reporter_name VARCHAR(150),
  reporter_email VARCHAR(255),
  reporter_phone VARCHAR(50),
  incident_type VARCHAR(100) NOT NULL, -- child_protection, harassment, bullying, safe_recruitment, outdoor_safety, other
  severity VARCHAR(30) NOT NULL DEFAULT 'medium', -- low, medium, high, critical
  status VARCHAR(30) NOT NULL DEFAULT 'reported', -- reported, triaged, investigating, action_taken, closed
  detailed_narrative TEXT NOT NULL,
  incident_date DATE,
  incident_location TEXT,
  is_escalated BOOLEAN DEFAULT FALSE,
  escalation_notes TEXT,
  assigned_officer_id UUID REFERENCES users(id),
  corrective_actions TEXT,
  retention_expiry_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 29. Safeguarding Case Events (Audit trail)
CREATE TABLE IF NOT EXISTS safeguarding_case_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID REFERENCES safeguarding_cases(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 30. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 31. Newsletter Subscriptions
CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  consent_given_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- 32. Partners (Transparent partner registry)
CREATE TABLE IF NOT EXISTS partners (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  status VARCHAR(50) DEFAULT 'placeholder', -- verified, pending_dialogue, placeholder
  description TEXT NOT NULL,
  website_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 33. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(100),
  details JSONB DEFAULT '{}'::jsonb,
  ip_address VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 34. Consent Records
CREATE TABLE IF NOT EXISTS consent_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  consent_type VARCHAR(100) NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT TRUE,
  granted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for optimal performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_memberships_code ON memberships(member_id_code);
CREATE INDEX IF NOT EXISTS idx_memberships_user ON memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_user ON membership_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON membership_applications(status);
CREATE INDEX IF NOT EXISTS idx_events_slug ON events(slug);
CREATE INDEX IF NOT EXISTS idx_events_chapter ON events(chapter_id);
CREATE INDEX IF NOT EXISTS idx_registrations_ticket ON event_registrations(qr_ticket_code);
CREATE INDEX IF NOT EXISTS idx_courses_slug ON courses(slug);
CREATE INDEX IF NOT EXISTS idx_certificates_code ON certificates(certificate_code);
CREATE INDEX IF NOT EXISTS idx_safeguarding_ref ON safeguarding_cases(case_reference);
CREATE INDEX IF NOT EXISTS idx_safeguarding_status ON safeguarding_cases(status);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
