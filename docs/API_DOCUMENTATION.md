# Scout Protective Network (SPN) — API Specifications

## 1. Authentication Endpoints

### `POST /api/auth/register`
Creates a new user profile and sets an HTTP-only session cookie.
- **Request Body**:
  ```json
  {
    "fullName": "Tanzim Ahmed",
    "email": "tanzim@example.com",
    "password": "SecurePassword123!",
    "phone": "+8801711000000",
    "city": "Dhaka",
    "roleInterest": "youth_member"
  }
  ```
- **Response**: `200 OK` with user object and session cookie.

### `POST /api/auth/login`
Authenticates existing credentials and sets an HTTP-only cookie.
- **Request Body**: `{"email": "...", "password": "..."}`
- **Response**: `200 OK` with roles and profile metadata.

### `POST /api/auth/logout`
Deletes the `spn_session` cookie.

### `GET /api/auth/me`
Retrieves currently authenticated session user profile and active membership status.

---

## 2. Public Verification Endpoints

### `GET /api/membership/verify/[id]`
Validates an SPN Member ID (e.g., `SPN-2026-0042`) without exposing private PII.
- **Response `200 OK`**:
  ```json
  {
    "verified": true,
    "memberId": "SPN-2026-0042",
    "fullName": "Farhan Kabir",
    "category": "Rover Scout",
    "chapter": "Sylhet Highlands Chapter",
    "region": "Sylhet Division",
    "status": "active",
    "validFrom": "2026-01-01",
    "validUntil": "2026-12-31",
    "verifiedAt": "2026-10-19T13:46:04.886Z"
  }
  ```
- **Security**: Strictly excludes telephone numbers, home addresses, dates of birth, guardian information, and uploaded ID scans.

---

## 3. Safeguarding Endpoints

### `POST /api/safeguarding/report`
Lodges a confidential incident report directly with Designated Safeguarding Leads.
- **Parameters**: `isAnonymous`, `reporterName`, `reporterEmail`, `reporterPhone`, `incidentType`, `severity`, `detailedNarrative`, `isEscalated`, `escalationReason`, `consentToInvestigation`.
- **Response**: `200 OK` with unique tracking code `SPN-SAFE-YYYY-XXXX`.

### `GET /api/admin/safeguarding` (Restricted)
Requires `safeguarding_officer`, `auditor`, or `super_admin` role. Returns list of confidential incident dossiers.

### `PATCH /api/admin/safeguarding` (Restricted)
Updates case status (`triaged`, `investigating`, `action_taken`, `closed`) and logs an immutable audit event in `safeguarding_case_events`.

---

## 4. Events & Training Endpoints

### `POST /api/events/register`
Registers authenticated member for an event. Automatically allocates priority waitlist if capacity is reached.

### `POST /api/training/quiz`
Submits quiz answers, computes score on server, validates against course `min_passing_score`, and creates an official verified certificate if passing threshold is met.
