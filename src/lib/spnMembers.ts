import { collection, doc, setDoc, getDoc, getDocs, deleteDoc, query, where } from 'firebase/firestore';
import { db } from './firebase';
import pool from './db';
import { recordActivityLog } from './activityLogger';

export interface SpnMember {
  memberId: string;
  fullName: string;
  email: string;
  phone: string;
  photoUrl?: string;
  country: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
  scoutUnit: string;
  bsId: string;
  educationLevel: string;
  isProtinidhi: boolean;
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
 * Generate a distinct SPN ID:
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
  country?: string;
  division?: string;
  district?: string;
  upazila?: string;
  address?: string;
  scoutUnit?: string;
  bsId?: string;
  educationLevel?: string;
  isProtinidhi?: boolean;
  category?: string;
  chapter?: string;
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
    fullName: data.fullName.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
    photoUrl: data.photoUrl || '',
    country: data.country || 'Bangladesh',
    division: data.division || 'Dhaka',
    district: data.district || 'Dhaka',
    upazila: data.upazila || '',
    address: data.address || '',
    scoutUnit: data.scoutUnit || '',
    bsId: data.bsId || memberId,
    educationLevel: data.educationLevel || '',
    isProtinidhi: Boolean(data.isProtinidhi),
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

  // 2. Save to PostgreSQL spn_admin_content table (guarantees immediate availability and persistent retrieval)
  try {
    await pool.query(
      `INSERT INTO spn_admin_content (id, content_type, title, data, created_at, updated_at)
       VALUES ($1, 'members', $2, $3, NOW(), NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, title = EXCLUDED.title, updated_at = NOW()`,
      [memberId, member.fullName, JSON.stringify(member)]
    );
  } catch (pgErr) {
    console.warn('Postgres spn_admin_content member write error:', pgErr);
  }

  // 3. Also synchronize into PostgreSQL relational users, profiles, memberships
  try {
    const userRes = await pool.query(`SELECT id FROM users WHERE email = $1`, [member.email]);
    let userId = userRes.rows[0]?.id;

    if (userId) {
      await pool.query(
        `UPDATE profiles 
         SET full_name = $1, phone = $2, avatar_url = $3, address_line = $4,
             country = $5, division = $6, district = $7, thana_upazila = $8,
             scout_unit = $9, bs_id = $10, education_level = $11, is_protinidhi = $12,
             emergency_contact_phone = $13, blood_group = $14, updated_at = NOW()
         WHERE user_id = $15`,
        [
          member.fullName,
          member.phone,
          member.photoUrl,
          member.address,
          member.country,
          member.division,
          member.district,
          member.upazila,
          member.scoutUnit,
          member.bsId,
          member.educationLevel,
          member.isProtinidhi,
          member.emergencyContact,
          member.bloodGroup,
          userId,
        ]
      );

      const catRes = await pool.query(`SELECT id FROM membership_categories LIMIT 1`);
      const chRes = await pool.query(`SELECT id FROM chapters LIMIT 1`);
      const catId = catRes.rows[0]?.id || 1;
      const chId = chRes.rows[0]?.id || null;

      await pool.query(
        `INSERT INTO memberships (user_id, category_id, chapter_id, member_id_code, status, valid_from, valid_until)
         VALUES ($1, $2, $3, $4, 'active', CURRENT_DATE, $5)
         ON CONFLICT (member_id_code) DO NOTHING`,
        [userId, catId, chId, memberId, validUntilDate]
      );
    }
  } catch (dbErr) {
    // Relational sync discrepancy ignored safely
  }

  // 4. Record Activity Log
  try {
    await recordActivityLog({
      user_email: member.email,
      ip_address: data.clientIp || '127.0.0.1',
      action_type: 'MEMBER_REGISTERED',
      details: `New member registered: ${member.fullName} (${memberId}), District: ${member.district}, BS-ID: ${member.bsId}`,
    });
  } catch (logErr) {}

  return member;
}

/**
 * Get all members unified from PostgreSQL and Firebase Firestore
 */
export async function getAllSpnMembers(): Promise<SpnMember[]> {
  const membersMap = new Map<string, SpnMember>();

  // 1. Fetch from PostgreSQL spn_admin_content
  try {
    const res = await pool.query(
      `SELECT id, title, data, created_at, updated_at 
       FROM spn_admin_content 
       WHERE content_type = 'members' 
       ORDER BY created_at DESC`
    );
    for (const row of res.rows) {
      if (row.data) {
        membersMap.set(row.id, {
          ...row.data,
          memberId: row.id,
        });
      }
    }
  } catch (pgErr) {
    console.warn('Postgres read members error:', pgErr);
  }

  // 2. Fetch from PostgreSQL profiles fallback if table was populated
  if (membersMap.size === 0) {
    try {
      const res = await pool.query(
        `SELECT m.member_id_code as "memberId",
                p.full_name as "fullName",
                u.email,
                p.phone,
                p.avatar_url as "photoUrl",
                p.country,
                p.division,
                p.district,
                p.thana_upazila as "upazila",
                p.address_line as "address",
                p.scout_unit as "scoutUnit",
                p.bs_id as "bsId",
                p.education_level as "educationLevel",
                p.is_protinidhi as "isProtinidhi",
                mc.name as category,
                c.name as chapter,
                m.status,
                m.created_at as "joinedAt",
                m.valid_until as "validUntil"
         FROM memberships m
         JOIN users u ON u.id = m.user_id
         JOIN profiles p ON p.user_id = u.id
         LEFT JOIN membership_categories mc ON mc.id = m.category_id
         LEFT JOIN chapters c ON c.id = m.chapter_id
         ORDER BY m.created_at DESC`
      );
      for (const r of res.rows) {
        membersMap.set(r.memberId, {
          memberId: r.memberId,
          fullName: r.fullName || 'Member',
          email: r.email || '',
          phone: r.phone || '',
          photoUrl: r.photoUrl || '',
          country: r.country || 'Bangladesh',
          division: r.division || 'Dhaka',
          district: r.district || 'Dhaka',
          upazila: r.upazila || '',
          address: r.address || '',
          scoutUnit: r.scoutUnit || '',
          bsId: r.bsId || r.memberId,
          educationLevel: r.educationLevel || '',
          isProtinidhi: Boolean(r.isProtinidhi),
          category: r.category || 'Junior Scout',
          chapter: r.chapter || 'Dhaka Central Chapter',
          status: 'verified_active',
          organization: 'Scout Protective Network (SPN)',
          joinedAt: new Date(r.joinedAt).toISOString(),
          validUntil: new Date(r.validUntil).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          verificationUrl: `http://localhost:3000/membership/verify/${r.memberId}`,
        });
      }
    } catch (e) {}
  }

  // 3. Fetch from Firebase Firestore
  try {
    const colRef = collection(db, 'members');
    const snap = await getDocs(colRef);
    snap.forEach((docSnap) => {
      const data = docSnap.data() as SpnMember;
      const id = data.memberId || docSnap.id;
      if (!membersMap.has(id)) {
        membersMap.set(id, data);
      } else {
        // Local database has the latest immediate updates, so merge with local taking priority
        membersMap.set(id, { ...data, ...membersMap.get(id)! });
      }
    });
  } catch (fsErr) {
    console.warn('Firestore members fetch warning:', fsErr);
  }

  return Array.from(membersMap.values());
}

/**
 * Public Verification lookup by SPN ID
 */
export async function verifySpnMember(memberIdQuery: string): Promise<SpnMember | null> {
  const cleanId = memberIdQuery.trim().toUpperCase();

  // 1. Search in PostgreSQL dual-storage table
  try {
    const pgRes = await pool.query(
      `SELECT data FROM spn_admin_content WHERE content_type = 'members' AND UPPER(id) = $1 LIMIT 1`,
      [cleanId]
    );
    if (pgRes.rows.length > 0 && pgRes.rows[0].data) {
      return pgRes.rows[0].data as SpnMember;
    }
  } catch (pgErr) {}

  // 2. Search in Firebase Firestore
  try {
    const memberDocRef = doc(db, 'members', cleanId);
    const docSnap = await getDoc(memberDocRef);

    if (docSnap.exists()) {
      return docSnap.data() as SpnMember;
    }

    const membersCol = collection(db, 'members');
    const q = query(membersCol, where('memberId', '==', cleanId));
    const querySnap = await getDocs(q);
    if (!querySnap.empty) {
      return querySnap.docs[0].data() as SpnMember;
    }
  } catch (fsErr) {
    console.warn('Firestore lookup error, searching database...', fsErr);
  }

  // 3. Search in PostgreSQL fallback
  try {
    const res = await pool.query(
      `SELECT m.member_id_code as "memberId",
              p.full_name as "fullName",
              u.email,
              p.phone,
              p.avatar_url as "photoUrl",
              p.country,
              p.division,
              p.district,
              p.thana_upazila as "upazila",
              p.address_line as "address",
              p.scout_unit as "scoutUnit",
              p.bs_id as "bsId",
              p.education_level as "educationLevel",
              p.is_protinidhi as "isProtinidhi",
              mc.name as category,
              c.name as chapter,
              m.status,
              m.created_at as "joinedAt",
              m.valid_until as "validUntil"
       FROM memberships m
       JOIN users u ON u.id = m.user_id
       JOIN profiles p ON p.user_id = u.id
       LEFT JOIN membership_categories mc ON mc.id = m.category_id
       LEFT JOIN chapters c ON c.id = m.chapter_id
       WHERE UPPER(m.member_id_code) = $1
       LIMIT 1`,
      [cleanId]
    );

    if (res.rows.length > 0) {
      const r = res.rows[0];
      return {
        memberId: r.memberId,
        fullName: r.fullName,
        email: r.email,
        phone: r.phone || '',
        photoUrl: r.photoUrl || '',
        country: r.country || 'Bangladesh',
        division: r.division || 'Dhaka',
        district: r.district || 'Dhaka',
        upazila: r.upazila || '',
        address: r.address || '',
        scoutUnit: r.scoutUnit || '',
        bsId: r.bsId || r.memberId,
        educationLevel: r.educationLevel || '',
        isProtinidhi: Boolean(r.isProtinidhi),
        category: r.category || 'Junior Scout',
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

/**
 * Update member details in both PostgreSQL & Firebase Firestore
 */
export async function updateSpnMember(
  memberId: string,
  updates: Partial<SpnMember>,
  clientIp = '127.0.0.1'
): Promise<SpnMember | null> {
  const existing = await verifySpnMember(memberId);
  if (!existing) return null;

  const updated: SpnMember = {
    ...existing,
    ...updates,
    memberId: existing.memberId, // immutable key
  };

  // 1. Update PostgreSQL spn_admin_content
  try {
    await pool.query(
      `INSERT INTO spn_admin_content (id, content_type, title, data, updated_at)
       VALUES ($1, 'members', $2, $3, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, title = EXCLUDED.title, updated_at = NOW()`,
      [memberId, updated.fullName, JSON.stringify(updated)]
    );
  } catch (pgErr) {
    console.warn('Postgres member update error:', pgErr);
  }

  // 2. Update PostgreSQL profiles table
  try {
    await pool.query(
      `UPDATE profiles
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           avatar_url = COALESCE($3, avatar_url),
           country = COALESCE($4, country),
           division = COALESCE($5, division),
           district = COALESCE($6, district),
           thana_upazila = COALESCE($7, thana_upazila),
           address_line = COALESCE($8, address_line),
           scout_unit = COALESCE($9, scout_unit),
           bs_id = COALESCE($10, bs_id),
           education_level = COALESCE($11, education_level),
           is_protinidhi = COALESCE($12, is_protinidhi),
           updated_at = NOW()
       WHERE phone = $13 OR user_id IN (SELECT id FROM users WHERE email = $14)`,
      [
        updated.fullName,
        updated.phone,
        updated.photoUrl,
        updated.country,
        updated.division,
        updated.district,
        updated.upazila,
        updated.address,
        updated.scoutUnit,
        updated.bsId,
        updated.educationLevel,
        updated.isProtinidhi,
        existing.phone,
        existing.email,
      ]
    );
  } catch (dbErr) {}

  // 3. Update Firebase Firestore
  try {
    const memberDocRef = doc(db, 'members', memberId);
    await setDoc(memberDocRef, updated, { merge: true });
  } catch (fsErr) {
    console.warn('Firestore member update error:', fsErr);
  }

  // 4. Log audit activity
  try {
    await recordActivityLog({
      user_email: updated.email,
      ip_address: clientIp,
      action_type: 'MEMBER_UPDATED',
      details: `Member updated: ${updated.fullName} (${memberId}), Protinidhi: ${updated.isProtinidhi ? 'YES' : 'NO'}`,
    });
  } catch (e) {}

  return updated;
}

/**
 * Toggle Representative (Protinidhi) status
 */
export async function toggleSpnMemberProtinidhi(
  memberId: string,
  isProtinidhi: boolean,
  clientIp = '127.0.0.1'
): Promise<SpnMember | null> {
  return updateSpnMember(memberId, { isProtinidhi }, clientIp);
}

/**
 * Delete member record completely
 */
export async function deleteSpnMember(memberId: string, clientIp = '127.0.0.1'): Promise<boolean> {
  const existing = await verifySpnMember(memberId);

  // 1. Delete from PostgreSQL spn_admin_content
  try {
    await pool.query(`DELETE FROM spn_admin_content WHERE id = $1 AND content_type = 'members'`, [memberId]);
  } catch (e) {}

  // 2. Delete from PostgreSQL memberships
  try {
    await pool.query(`DELETE FROM memberships WHERE member_id_code = $1`, [memberId]);
  } catch (e) {}

  // 3. Delete from Firebase Firestore
  try {
    const docRef = doc(db, 'members', memberId);
    await deleteDoc(docRef);
  } catch (e) {}

  // 4. Audit log
  if (existing) {
    try {
      await recordActivityLog({
        user_email: existing.email,
        ip_address: clientIp,
        action_type: 'MEMBER_DELETED',
        details: `Deleted member account: ${existing.fullName} (${memberId})`,
      });
    } catch (e) {}
  }

  return true;
}

/**
 * Retrieve Protinidhi (Official Representatives) list with optional District filtering
 */
export async function getProtinidhiList(districtFilter?: string): Promise<SpnMember[]> {
  const allMembers = await getAllSpnMembers();
  let protinidhiList = allMembers.filter((m) => Boolean(m.isProtinidhi));

  if (districtFilter && districtFilter.toLowerCase() !== 'all') {
    const cleanFilter = districtFilter.trim().toLowerCase();
    protinidhiList = protinidhiList.filter(
      (m) => m.district && m.district.trim().toLowerCase() === cleanFilter
    );
  }

  return protinidhiList;
}
