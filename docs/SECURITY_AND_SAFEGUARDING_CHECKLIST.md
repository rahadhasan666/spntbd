# Scout Protective Network (SPN) — Pre-Launch Security & Safeguarding Checklist

## 1. Statutory & Legal Verification
- [ ] Complete formal non-profit registration filing under the Societies Registration Act / NGO Affairs Bureau in Bangladesh.
- [ ] Ensure all public disclaimers regarding non-affiliation with Bangladesh Scouts and WOSM are prominently visible across footers and terms.
- [ ] Obtain formal written legal review of the Child Protection Policy and Volunteer Code of Conduct prior to production launch.

## 2. Technical Security & Authorization Barriers
- [x] **HTTP-Only Cookies**: Session tokens stored with `httpOnly: true`, `sameSite: lax`, and `secure` in production.
- [x] **Password Hashing**: Strong `bcryptjs` hashing with appropriate work factor applied to all user passwords.
- [x] **Role-Based Access Control (RBAC)**: Server-side authorization verifying `roles` before returning sensitive resources.
- [x] **Safeguarding Data Segregation**: General administrators are barred from viewing or querying records in `safeguarding_cases`.
- [x] **Public Verification PII Sanitization**: Public verification returns strictly non-PII fields (no phone, no birth date, no guardian info, no address).
- [x] **Input Validation**: All forms and endpoints validated at runtime with strict Zod schemas.
- [x] **Robots & Indexing**: Private dashboards (`/admin`, `/dashboard`, `/api`) explicitly disallowed in `robots.ts`.

## 3. Child Protection & Safeguarding Operations
- [x] **Emergency Disclaimer**: Persistent notification that website is not a replacement for 999 or 1098 emergency dispatch.
- [x] **Two-Deep Adult Supervision**: Mandatory policy acknowledgment for all troop leaders.
- [x] **Independent Whistleblowing**: Independent escalation flag enabled on confidential report submissions.
- [x] **No AI Decision Making**: Human investigation requirement enforced; automated closure disabled.

## 4. Operational Credentials & Deployment
- [ ] Configure production PostgreSQL database on Supabase or AWS RDS with automated daily snapshots.
- [ ] Generate a cryptographically secure `JWT_SECRET` (at least 64 hex characters) and populate `.env.production`.
- [ ] Configure transactional email provider (e.g., Postmark / AWS SES) for automated application status alerts and safeguarding emergency notifications.
- [ ] Configure commercial payment gateway credentials (SSLCommerz / bKash / Stripe) when statutory donation collection approval is finalized.
