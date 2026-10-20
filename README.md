# Scout Protective Network (SPN)

> **Empowering Scouts. Protecting Every Journey.**

Official production platform for **Scout Protective Network (SPN)**, an independent scouting organization operating in Bangladesh with international participation.

## Core Features & Modules

- **Child Safeguarding & Protection**: Confidential incident reporting desk, incident reference tracking (`/safeguarding/track`), policy compliance, and audit event logs.
- **Representative Council (প্রতিনিধি পরিষদ)**: District & Division hierarchy selection, automated location cascade, representative profiles (`/representatives`).
- **Events & Attendees Management**: Event scheduling, capacity control, attendee roster with 1-click check-in, ticket verification, and emergency contact tracking.
- **Cinematic Video Splash Screen**: Responsive loading screen (`public/videos/splash.mp4`) with audio mute/unmute controls, elapsed progress bar, and mobile/desktop optimization.
- **Membership & Verification**: Multi-category membership application, dynamic BS ID generation, QR-verified digital credentials.
- **Administration Dashboard (`/admin`)**: Complete control over articles, announcements, safeguarding triage, volunteer opportunities, subscriber lists, and events.
- **Dual Database Architecture**: Unified local PostgreSQL database with remote Firebase Firestore and Firebase Authentication integration.

## Getting Started

First, install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Technologies Used
- **Framework**: Next.js 16 (App Router, Turbopack)
- **Database**: PostgreSQL & Firebase Firestore
- **Authentication**: JWT Cookies & Firebase Authentication
- **Styling**: Tailwind CSS & Lucide Icons
- **Language**: TypeScript
