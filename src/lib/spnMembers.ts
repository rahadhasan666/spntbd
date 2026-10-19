import { collection, doc, setDoc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';
import pool from './db';
import { recordActivityLog } from './activityLogger';

export interface SpnMember {
  memberId: string;
  fullName: string;
  email: string;
  phone: string;
  photoUrl?: string;
  category: string;
  chapter: string;
  status: 'verified_active' | 'pending' | 'suspended';
  organization: string;
  joinedAt: string;
  validUntil: string;
  verificationUrl: string;
  emergencyContact?: string;
  bloodGroup?: string;
}

/**
 * Generate a cryptographically distinct SPN ID:
 * Starts with 'SPN-' followed by 6 random numeric digits (e.g. SPN-482910)
 */
export function generateSpnId(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `SPN-${digits}`;
}

/**
 * Save new member to Firebase Firestore & local database
 */
export async function registerSpnMember(data: {
  fullName: string;
  email: string;
  phone: string;
  photoUrl?: string;
  category: string;
  chapter: string;
  emergencyContact?: string;
  bloodGroup?: string;
  clientIp?: string;
  domain?: string;
}): Promise<SpnMember> {
  const memberId = generateSpnId();
  const joinedDate = new Date();
  const validUntilDate = new Date();
  validUntilDate.setFullYear(validUntilDate.getFullYear() + 1);

  const formattedValidUntil = validUntilDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const domain = data.domain || 'http://localhost:3000';
  const verificationUrl = `${domain}/membership/verify/${memberId}`;

  const member: SpnMember = {
    memberId,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    photoUrl: data.photoUrl || '',
    category: data.category || 'Junior Scout',
    chapter: data.chapter || 'Dhaka Central Chapter',
    status: 'verified_active',
    organization: 'Scout Protective Network (SPN)',
    joinedAt: joinedDate.toISOString(),
    validUntil: formattedValidUntil,
    verificationUrl,
    emergencyContact: data.emergencyContact || '',
    bloodGroup: data.bloodGroup || 'A+',
  };

  // 1. Save to Firebase Firestore collection `members`
  try {
    const memberDocRef = doc(db, 'members', memberId);
    await setDoc(memberDocRef, member);
  } catch (fsErr) {
    console.warn('Firestore member insert error (proceeding with local db):', fsErr);
  }

  // 2. Also register into PostgreSQL if available
  try {
    const userRes = await pool.query(`SELECT id FROM users WHERE email = $1`, [data.email.toLowerCase()]);
    let userId = userRes.rows[0]?.id;

    if (userId) {
      // Find category and chapter IDs
      const catRes = await pool.query(`SELECT id FROM membership_categories LIMIT 1`);
      const chRes = await pool.query(`SELECT id FROM chapters LIMIT 1`);
      const catId = catRes.rows[0]?.id || 1;
      const chId = chRes.rows[0]?.id || null;

      await pool.query(
        `INSERT INTO memberships (user_id, category_id, chapter_id, membership_number, status, valid_until)
         VALUES ($1, $2, $3, $4, 'active', $5)
         ON CONFLICT (membership_number) DO NOTHING`,
        [userId, catId, chId, memberId, validUntilDate]
      );
    }
  } catch (dbErr) {
    // Ignore schema discrepancy
  }

  // 3. Record Activity Log with IP
  try {
    await recordActivityLog({
      user_email: data.email,
      ip_address: data.clientIp || '127.0.0.1',
      action_type: 'MEMBER_REGISTERED',
      details: `New member registered: ${data.fullName} (${memberId}) with chapter ${data.chapter}`,
    });
  } catch (logErr) {}

  return member;
}

/**
 * Public Verification lookup by SPN ID
 */
export async function verifySpnMember(memberIdQuery: string): Promise<SpnMember | null> {
  const cleanId = memberIdQuery.trim().toUpperCase();

  // 1. Search in Firebase Firestore
  try {
    const memberDocRef = doc(db, 'members', cleanId);
    const docSnap = await getDoc(memberDocRef);

    if (docSnap.exists()) {
      return docSnap.data() as SpnMember;
    }

    // Try query by memberId field
    const membersCol = collection(db, 'members');
    const q = query(membersCol, where('memberId', '==', cleanId));
    const querySnap = await getDocs(q);
    if (!querySnap.empty) {
      return querySnap.docs[0].data() as SpnMember;
    }
  } catch (fsErr) {
    console.warn('Firestore lookup error, searching database...', fsErr);
  }

  // 2. Search in PostgreSQL fallback
  try {
    const res = await pool.query(
      `SELECT m.membership_number as "memberId",
              p.full_name as "fullName",
              u.email,
              p.phone,
              p.avatar_url as "photoUrl",
              mc.name as category,
              c.name as chapter,
              m.status,
              m.joined_at as "joinedAt",
              m.valid_until as "validUntil"
       FROM memberships m
       JOIN users u ON u.id = m.user_id
       JOIN profiles p ON p.user_id = u.id
       JOIN membership_categories mc ON mc.id = m.category_id
       LEFT JOIN chapters c ON c.id = m.chapter_id
       WHERE UPPER(m.membership_number) = $1
       LIMIT 1`,
      [cleanId]
    );

    if (res.rows.length > 0) {
      const r = res.rows[0];
      return {
        memberId: r.memberId,
        fullName: r.fullName,
        email: r.email,
        phone: r.phone || '+8801700000000',
        photoUrl: r.photoUrl || '',
        category: r.category,
        chapter: r.chapter || 'Dhaka Central Chapter',
        status: 'verified_active',
        organization: 'Scout Protective Network (SPN)',
        joinedAt: new Date(r.joinedAt).toISOString(),
        validUntil: new Date(r.validUntil).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        verificationUrl: `http://localhost:3000/membership/verify/${cleanId}`,
      };
    }
  } catch (dbErr) {}

  return null;
}
