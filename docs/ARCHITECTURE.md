# Scout Protective Network (SPN) — System Architecture Documentation

## 1. Executive Overview
Scout Protective Network is an international scouting and youth protection platform built using Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, PostgreSQL 18, and standard-compliant security modules.

The application serves three distinct operational environments:
1. **Public Outreach & Portal**: 30+ responsive, accessible English-language pages providing transparent information, event discovery, chapter directories, and public credential verification.
2. **Member Portal (`/dashboard`)**: Self-service hub for registered scouts and guardians, offering digital QR membership cards, course completion records, and event check-in passes.
3. **Administrative & Safeguarding Console (`/admin`, `/admin/safeguarding`)**: Multi-tiered management platform supporting membership review state machines, chapter management, audit logging, and a strictly isolated child protection incident triage center.

---

## 2. Technical Stack & Architecture Decisions

| Component | Choice | Rationale |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | Server Components for optimal SEO and performance, server actions, route handlers for secure API endpoints. |
| **Language** | TypeScript (Strict Mode) | Full type safety across database entities, Zod schemas, and UI props. |
| **Design System** | Tailwind CSS v4 (Gravity UI Tokens) | Strict light-only theme adhering to organizational colors: White (`#FFFFFF`), Forest Green (`#15803D`), Sky Blue (`#2563EB`), Sunshine Yellow (`#FACC15`), Soft Mint (`#DCFCE7`), Pale Blue (`#DBEAFE`), Warm Slate (`#334155`). |
| **Database** | PostgreSQL 18.6 | Relational normalization, transactional ACID guarantees, foreign keys, JSONB for document metadata, indexes on queries. |
| **Authentication** | HTTP-Only Cookies + JWT + Bcrypt | Prevents XSS token exfiltration, verifies password hashes, manages server-side sessions. |
| **Validation** | Zod | Strict runtime schema parsing and error handling for all forms and API endpoints. |
| **Testing** | Vitest + Playwright | High-speed unit and integration testing; end-to-end user journey validation. |

---

## 3. Security & Safeguarding Confidentiality Barrier

```mermaid
graph TD
    A[Public Web / Visitor] -->|Submit Report| B[POST /api/safeguarding/report]
    B -->|Isolated Insert| C[(safeguarding_cases)]
    B -->|Immutable Audit Log| D[(safeguarding_case_events)]
    
    E[General Administrators] -->|Forbidden 403| C
    F[Designated Safeguarding Officer] -->|Authorized RBAC| G[/admin/safeguarding Portal]
    G -->|Triage & Corrective Action| C
```

- **Strict Isolation**: General administrators and chapter coordinators are denied permission to query or view records in `safeguarding_cases`.
- **Public Verification Sanitization**: The public endpoint `/api/membership/verify/[id]` returns exclusively minimum required details (Status, Name, Category, Chapter, Valid Dates). Personal contact numbers, residential addresses, dates of birth, and guardian details are never returned.
- **No AI Adjudication**: In compliance with child welfare standards, allegations are never processed by automated AI models or closed automatically.

---

## 4. Membership Application State Machine

```
[draft] ---> [submitted] ---> [under_review] ---> [approved] (Issues Member ID & QR Pass)
                                      |--------> [additional_information_required]
                                      |--------> [rejected]
```
Transitions are enforced server-side. Once approved, the system generates a unique member code (`SPN-YYYY-XXXX`) and promotes user roles.
