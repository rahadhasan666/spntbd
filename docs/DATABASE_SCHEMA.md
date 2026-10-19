# Scout Protective Network (SPN) — Database Schema Documentation

## 1. Overview
The SPN persistent database is implemented on **PostgreSQL 18** using normalized relations, foreign key constraints, unique indexes, and segregated sensitive tables.

### Total Tables: 34

| # | Table Name | Description | Key Columns |
|---|---|---|---|
| 1 | `users` | Core user identity & credentials | `id (UUID)`, `email`, `password_hash`, `is_active`, `mfa_enabled` |
| 2 | `profiles` | Member profile details | `user_id (FK)`, `full_name`, `phone`, `city`, `emergency_contact_phone` |
| 3 | `roles` | System roles | `id`, `name`, `description` |
| 4 | `permissions` | Granular permission flags | `id`, `code`, `module` |
| 5 | `role_permissions`| Role-to-permission mapping | `role_id (FK)`, `permission_id (FK)` |
| 6 | `user_roles` | User assigned roles | `user_id (FK)`, `role_id (FK)` |
| 7 | `chapters` | Scout chapters & meeting hubs | `id (UUID)`, `name`, `code`, `country`, `region`, `meeting_hub_address` |
| 8 | `chapter_members`| Chapter membership rosters | `chapter_id (FK)`, `user_id (FK)`, `role_in_chapter` |
| 9 | `membership_categories` | Age & fee categories | `id`, `name`, `code`, `age_min`, `age_max`, `annual_dues_bdt` |
| 10 | `memberships` | Active official scout credentials| `id (UUID)`, `member_id_code`, `user_id (FK)`, `status`, `valid_until` |
| 11 | `membership_applications` | Multi-step application states | `id (UUID)`, `status`, `documents_json`, `guardian_consent_status` |
| 12 | `guardianships` | Minor-to-guardian relationships | `guardian_user_id (FK)`, `minor_user_id (FK)`, `is_verified` |
| 13 | `events` | Expeditions, camps, jamborees | `id (UUID)`, `title`, `slug`, `capacity`, `registered_count`, `start_time` |
| 14 | `event_registrations` | Event tickets & QR check-in | `event_id (FK)`, `user_id (FK)`, `status`, `qr_ticket_code` |
| 15 | `courses` | Training modules | `id (UUID)`, `title`, `slug`, `min_passing_score`, `is_mandatory_safeguarding` |
| 16 | `lessons` | Modular training lessons | `course_id (FK)`, `order_index`, `title`, `content_markdown` |
| 17 | `quizzes` | Knowledge evaluation questions | `course_id (FK)`, `question`, `options_json`, `correct_index` |
| 18 | `enrollments` | Member course progress | `user_id (FK)`, `course_id (FK)`, `status`, `quiz_score` |
| 19 | `certificates` | Issued digital credentials | `id (UUID)`, `certificate_code`, `user_id (FK)`, `course_id (FK)` |
| 20 | `awards` | Merit badge definitions | `id`, `title`, `category`, `required_hours` |
| 21 | `achievements` | Badge submissions & approvals | `user_id (FK)`, `award_id (FK)`, `status`, `reviewed_by (FK)` |
| 22 | `service_records`| Community service hours log | `user_id (FK)`, `activity_title`, `hours`, `is_verified` |
| 23 | `volunteer_opportunities` | Open volunteer posts | `id (UUID)`, `title`, `role_type`, `chapter_id (FK)` |
| 24 | `volunteer_assignments` | Volunteer deployments | `opportunity_id (FK)`, `user_id (FK)`, `status` |
| 25 | `articles` | CMS news & updates | `id (UUID)`, `title`, `slug`, `category`, `published_at` |
| 26 | `policies` | Institutional safeguarding rules| `id (UUID)`, `title`, `slug`, `version`, `effective_date` |
| 27 | `policy_acknowledgments`| Signed policy acknowledgments | `user_id (FK)`, `policy_id (FK)`, `acknowledged_at` |
| 28 | `safeguarding_cases` | Classified incident reports | `id (UUID)`, `case_reference`, `severity`, `status`, `is_escalated` |
| 29 | `safeguarding_case_events` | Immutable case audit trail | `case_id (FK)`, `actor_id (FK)`, `action`, `notes` |
| 30 | `notifications`| In-app user notifications | `user_id (FK)`, `title`, `message`, `is_read` |
| 31 | `newsletter_subscriptions`| Consent-backed newsletter | `email`, `consent_given_at`, `is_active` |
| 32 | `partners` | Partner directory & status | `id`, `name`, `category`, `status` |
| 33 | `audit_logs` | System governance audit trail | `user_id (FK)`, `action`, `entity_type`, `details (JSONB)` |
| 34 | `consent_records` | Privacy & guardian consents | `user_id (FK)`, `consent_type`, `granted` |

---

## 2. Migration Execution
Migrations are managed in `src/lib/schema.sql` and executed programmatically via `npm run db:migrate`.
