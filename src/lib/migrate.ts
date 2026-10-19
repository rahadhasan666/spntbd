import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import pool from './db';

export async function runMigrationsAndSeed() {
  const client = await pool.connect();
  try {
    console.log('🔄 Executing PostgreSQL schema migrations...');
    const schemaSql = fs.readFileSync(path.join(process.cwd(), 'src/lib/schema.sql'), 'utf-8');
    await client.query(schemaSql);
    console.log('✅ Schema tables verified/created.');

    // 1. Roles
    const roles = [
      { name: 'super_admin', desc: 'Full organizational and technical administrative access' },
      { name: 'safeguarding_officer', desc: 'Authorized child protection and confidential incident investigator' },
      { name: 'chapter_coordinator', desc: 'Regional chapter manager and event coordinator' },
      { name: 'scout_leader', desc: 'Direct youth troop and patrol leader' },
      { name: 'trainer', desc: 'Course instructor, quiz reviewer, and credential assessor' },
      { name: 'volunteer', desc: 'Active community service and event volunteer' },
      { name: 'youth_member', desc: 'Registered youth or rover scout member' },
      { name: 'guardian', desc: 'Parent or legal guardian of minor scout' },
      { name: 'content_editor', desc: 'CMS news, article, and resource manager' },
      { name: 'auditor', desc: 'Governance, compliance, and policy auditor' },
      { name: 'applicant', desc: 'Pending applicant awaiting membership verification' },
      { name: 'visitor', desc: 'Public guest or interested volunteer' },
    ];

    for (const r of roles) {
      await client.query(
        `INSERT INTO roles (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING`,
        [r.name, r.desc]
      );
    }

    // 2. Membership Categories
    const categories = [
      { name: 'Cub Scout', code: 'CUB', age_min: 6, age_max: 10, dues: 500, desc: 'Introductory youth scouting focusing on safety, teamwork, nature exploration, and character building.' },
      { name: 'Junior Scout', code: 'JNR', age_min: 11, age_max: 15, dues: 800, desc: 'Outdoor adventure, campcraft, first aid, patrol leadership, and environmental conservation.' },
      { name: 'Rover Scout', code: 'ROV', age_min: 16, age_max: 25, dues: 1000, desc: 'Senior youth leadership, disaster readiness, community service, and international fellowship.' },
      { name: 'Adult Leader & Volunteer', code: 'LDR', age_min: 25, age_max: 75, dues: 1500, desc: 'Vetted adult mentorship, safeguarding certified guidance, and chapter administration.' },
      { name: 'International Associate', code: 'INT', age_min: 18, age_max: 85, dues: 3000, desc: 'Global supporters, expatriate members, and international exchange partners.' },
    ];

    for (const c of categories) {
      await client.query(
        `INSERT INTO membership_categories (name, code, age_min, age_max, annual_dues_bdt, description)
         VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description`,
        [c.name, c.code, c.age_min, c.age_max, c.dues, c.desc]
      );
    }

    // 3. Chapters
    const chapters = [
      {
        name: 'Dhaka Central Chapter',
        code: 'DHAKA-01',
        region: 'Dhaka Division',
        division: 'Dhaka',
        hub: 'Dhanmondi Youth & Sports Complex, Road 8, Dhaka 1205',
        email: 'dhaka@spn.org',
        desc: 'Central metropolitan scouting unit facilitating youth leadership summits and urban emergency preparedness.'
      },
      {
        name: 'Chittagong Coastal Chapter',
        code: 'CTG-01',
        region: 'Chittagong Division',
        division: 'Chittagong',
        hub: 'Patuatuli Community Center, Agrabad C/A, Chattogram 4100',
        email: 'chittagong@spn.org',
        desc: 'Coastal resilience, marine conservation, flood response patrols, and maritime scouting.'
      },
      {
        name: 'Sylhet Highlands Chapter',
        code: 'SYL-01',
        region: 'Sylhet Division',
        division: 'Sylhet',
        hub: 'Shahjalal Eco-Park Hub, Dargah Gate, Sylhet 3100',
        email: 'sylhet@spn.org',
        desc: 'Mountain trail navigation, tea garden community outreach, and forest ecosystem protection.'
      },
      {
        name: 'London International Chapter',
        code: 'LON-INT-01',
        country: 'United Kingdom',
        region: 'Greater London',
        division: 'International Outreach',
        hub: 'St. Katherine Youth Hub, East London, E1W 1LA, UK',
        email: 'london@spn.org',
        desc: 'International liaison chapter connecting Bangladeshi diaspora youth and global scouting fellows.'
      }
    ];

    for (const ch of chapters) {
      await client.query(
        `INSERT INTO chapters (name, code, country, region, division, meeting_hub_address, contact_email, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (code) DO NOTHING`,
        [ch.name, ch.code, ch.country || 'Bangladesh', ch.region, ch.division, ch.hub, ch.email, ch.desc]
      );
    }

    // 4. Default Seed Users
    const defaultPassword = await bcrypt.hash('ScoutProtect2026!', 10);
    const users = [
      {
        email: 'admin@spn.org',
        role: 'super_admin',
        name: 'Tanzim Ahmed',
        phone: '+880 1711 000001',
        city: 'Dhaka',
        district: 'Dhaka',
      },
      {
        email: 'safeguarding@spn.org',
        role: 'safeguarding_officer',
        name: 'Dr. Nusrat Jahan',
        phone: '+880 1819 000002',
        city: 'Dhaka',
        district: 'Dhaka',
      },
      {
        email: 'leader@spn.org',
        role: 'scout_leader',
        name: 'Rafiqul Islam',
        phone: '+880 1912 000003',
        city: 'Chattogram',
        district: 'Chittagong',
      },
      {
        email: 'member@spn.org',
        role: 'youth_member',
        name: 'Farhan Kabir',
        phone: '+880 1614 000004',
        city: 'Sylhet',
        district: 'Sylhet',
      }
    ];

    for (const u of users) {
      const userRes = await client.query(
        `INSERT INTO users (email, password_hash, email_verified, is_active)
         VALUES ($1, $2, TRUE, TRUE)
         ON CONFLICT (email) DO UPDATE SET is_active = TRUE
         RETURNING id`,
        [u.email, defaultPassword]
      );
      const userId = userRes.rows[0].id;

      // Assign role
      const roleRes = await client.query(`SELECT id FROM roles WHERE name = $1`, [u.role]);
      if (roleRes.rows.length > 0) {
        await client.query(
          `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [userId, roleRes.rows[0].id]
        );
      }

      // Profile
      await client.query(
        `INSERT INTO profiles (user_id, full_name, phone, city, district, country, emergency_contact_name, emergency_contact_phone, blood_group)
         VALUES ($1, $2, $3, $4, $5, 'Bangladesh', 'Guardian Contact', '+880 1700 999999', 'B+')
         ON CONFLICT (user_id) DO UPDATE SET full_name = EXCLUDED.full_name`,
        [userId, u.name, u.phone, u.city, u.district]
      );

      // If youth member, create a sample active membership and certificate
      if (u.role === 'youth_member') {
        const catRes = await client.query(`SELECT id FROM membership_categories WHERE code = 'ROV' LIMIT 1`);
        const chRes = await client.query(`SELECT id FROM chapters WHERE code = 'SYL-01' LIMIT 1`);

        if (catRes.rows.length > 0 && chRes.rows.length > 0) {
          const memberIdCode = 'SPN-2026-0042';
          await client.query(
            `INSERT INTO memberships (member_id_code, user_id, category_id, chapter_id, status, valid_from, valid_until, qr_code_data)
             VALUES ($1, $2, $3, $4, 'active', '2026-01-01', '2026-12-31', $5)
             ON CONFLICT (user_id) DO NOTHING`,
            [memberIdCode, userId, catRes.rows[0].id, chRes.rows[0].id, `https://spn.org/membership/verify/${memberIdCode}`]
          );
        }
      }
    }

    // 5. Courses & Lessons
    const courseRes = await client.query(
      `INSERT INTO courses (title, slug, summary, min_passing_score, category, estimated_hours, is_mandatory_safeguarding)
       VALUES 
       ('Safeguarding & Youth Protection Fundamentals', 'safeguarding-fundamentals', 'Mandatory child protection standard, recognizing boundaries, anti-bullying, and confidential reporting protocols.', 80, 'Safeguarding', 3, TRUE),
       ('Leave No Trace & Outdoor Safety Ethics', 'leave-no-trace', 'Principles of low-impact wilderness camping, wildlife preservation, and campfire stewardship.', 75, 'Outdoor Skills', 4, FALSE),
       ('Wilderness First Aid & Emergency Response', 'first-aid-basics', 'Essential emergency stabilization, wound dressing, fracture immobilization, and heat exhaustion treatment.', 80, 'Health & Safety', 6, FALSE)
       ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title
       RETURNING id, slug`
    );

    for (const c of courseRes.rows) {
      if (c.slug === 'safeguarding-fundamentals') {
        await client.query(
          `INSERT INTO lessons (course_id, order_index, title, content_markdown) VALUES
           ($1, 1, 'Core Child Protection Tenets', 'Every child and youth scout has an unconditional right to feel respected, protected, and free from harm or harassment. Leaders must always maintain visible two-deep adult supervision.'),
           ($1, 2, 'Recognizing Warning Signs', 'Understanding behavioral indicators, signs of distress, peer-to-peer bullying, and physical neglect in activity settings.'),
           ($1, 3, 'Incident Reporting & Escalation', 'Step-by-step procedure to report disclosures immediately without conducting an informal investigation. Keep reporting strictly confidential.')
           ON CONFLICT DO NOTHING`,
          [c.id]
        );

        // Quiz
        await client.query(
          `INSERT INTO quizzes (course_id, question, options_json, correct_index, order_index) VALUES
           ($1, 'What is the minimum adult leadership standard required on overnight scout expeditions?', '["Single leader with phone", "Two-deep verified adult leadership", "Any adult volunteer present", "Youth self-governance"]'::jsonb, 1, 1),
           ($1, 'If a scout discloses an allegation of mistreatment, what is your mandatory obligation?', '["Investigate privately first", "Post in chapter group chat", "Immediately log a confidential report to Safeguarding Officers", "Wait for further evidence"]'::jsonb, 2, 2)
           ON CONFLICT DO NOTHING`,
          [c.id]
        );
      }
    }

    // 6. Events
    const chDhaka = await client.query(`SELECT id FROM chapters WHERE code = 'DHAKA-01' LIMIT 1`);
    if (chDhaka.rows.length > 0) {
      const dhakaId = chDhaka.rows[0].id;
      await client.query(
        `INSERT INTO events (title, slug, category, chapter_id, location_name, start_time, end_time, capacity, registration_deadline, requires_guardian_consent, description)
         VALUES 
         ('SPN National Youth Leadership Jamboree 2026', 'national-jamboree-2026', 'Jamboree', $1, 'National Scout Camp, Gazipur, Dhaka', '2026-11-15 08:00:00+06', '2026-11-18 18:00:00+06', 250, '2026-11-01 23:59:59+06', TRUE, 'Annual national scout gathering featuring outdoor survival skills, patrol leadership, international scout friendship, and environmental restoration.'),
         ('Sundarbans Coastal Trail & Mangrove Restoration', 'sundarbans-trail-2026', 'Expedition', $1, 'Sundarbans Edge Field Base, Khulna', '2026-12-05 07:00:00+06', '2026-12-08 17:00:00+06', 80, '2026-11-25 23:59:59+06', TRUE, 'Eco-scouting expedition planting mangrove saplings, surveying coastal erosion, and learning wildlife tracking under professional ranger supervision.')
         ON CONFLICT (slug) DO NOTHING`,
        [dhakaId]
      );
    }

    // 7. Policies
    const policies = [
      {
        title: 'SPN Child Protection & Youth Safeguarding Policy',
        slug: 'child-protection-policy',
        category: 'Safeguarding',
        version: '2.1',
        summary: 'Defines zero-tolerance standards, two-deep leadership, code of conduct, and mandatory reporting protocols.',
        content: `### 1. Fundamental Principle\nScout Protective Network is uncompromisingly committed to protecting all youth members from abuse, bullying, neglect, and exploitation.\n\n### 2. Mandatory Two-Deep Leadership\nA minimum of two registered, vetted adult leaders must be present during any scouting activity, meeting, or excursion.\n\n### 3. Immediate Reporting\nAny reasonable suspicion of harm must be reported directly to the Safeguarding Center within 2 hours.`
      },
      {
        title: 'Volunteer Code of Conduct',
        slug: 'volunteer-code-of-conduct',
        category: 'Governance',
        version: '1.4',
        summary: 'Behavioral expectations, integrity principles, anti-discrimination, and respectful mentorship guidelines.',
        content: `### 1. Integrity and Respect\nVolunteers act as positive role models, upholding scouting values of honesty, kindness, duty, and clean language.\n\n### 2. Digital Safety\nAdult leaders must never engage in private one-on-one digital messaging with youth members. All communications must include guardians or troop coordinators.`
      }
    ];

    for (const p of policies) {
      await client.query(
        `INSERT INTO policies (title, slug, category, version, summary, content_markdown, requires_acknowledgment)
         VALUES ($1, $2, $3, $4, $5, $6, TRUE)
         ON CONFLICT (slug) DO UPDATE SET summary = EXCLUDED.summary`,
        [p.title, p.slug, p.category, p.version, p.summary, p.content]
      );
    }

    // 8. Transparent Partner Registry
    const partners = [
      { name: 'Bangladesh Youth Environmental Initiative', category: 'Environmental', status: 'verified', desc: 'Collaborating on afforestation and climate adaptation field projects.' },
      { name: 'Red Crescent Youth Society (BD)', category: 'Disaster Readiness', status: 'pending_dialogue', desc: 'Technical dialogue for certified emergency first responder training.' },
      { name: 'International Youth Foundation Alliance', category: 'Youth Leadership', status: 'placeholder', desc: 'Prospective fellowship exchange partner (partnership under organizational review).' }
    ];

    for (const pr of partners) {
      await client.query(
        `INSERT INTO partners (name, category, status, description)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING`,
        [pr.name, pr.category, pr.status, pr.desc]
      );
    }

    console.log('✅ Migrations & Seed data completed successfully.');
  } catch (err) {
    console.error('❌ Migration failed:', err);
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  runMigrationsAndSeed()
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
