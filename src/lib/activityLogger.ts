import { collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from './firebase';
import pool from './db';

export interface ActivityLog {
  id?: string;
  timestamp: string;
  user_email: string;
  ip_address: string;
  action_type: string;
  details: string;
  user_agent?: string;
}

export async function recordActivityLog(log: Omit<ActivityLog, 'timestamp'> & { timestamp?: string }) {
  const timestamp = log.timestamp || new Date().toISOString();
  const entry: ActivityLog = {
    ...log,
    timestamp,
  };

  // 1. Save to Firebase Firestore collection `activity_logs`
  try {
    const logsCol = collection(db, 'activity_logs');
    await addDoc(logsCol, entry);
  } catch (fsErr) {
    console.warn('Firestore activity log error (fallback to local db):', fsErr);
  }

  // 2. Also record to PostgreSQL audit_logs if available
  try {
    await pool.query(
      `INSERT INTO audit_logs (action_type, target_entity, target_id, actor_user_id, ip_address, notes)
       VALUES ($1, 'system', 'audit', NULL, $2, $3)`,
      [entry.action_type, entry.ip_address, `${entry.user_email}: ${entry.details}`]
    );
  } catch (dbErr) {
    // Ignore local db failure if schema differs
  }

  return entry;
}

export async function fetchRecentActivityLogs(limitCount: number = 50): Promise<ActivityLog[]> {
  const logs: ActivityLog[] = [];

  // Try Firestore first
  try {
    const logsCol = collection(db, 'activity_logs');
    const q = query(logsCol, orderBy('timestamp', 'desc'), limit(limitCount));
    const snapshot = await getDocs(q);
    snapshot.forEach((doc) => {
      const data = doc.data() as ActivityLog;
      logs.push({ id: doc.id, ...data });
    });
  } catch (err) {
    console.warn('Could not read from Firestore activity_logs, querying local database...', err);
  }

  // Fallback / complement from local database if Firestore returned fewer
  if (logs.length === 0) {
    try {
      const res = await pool.query(
        `SELECT id, created_at as timestamp, ip_address, action_type, notes as details
         FROM audit_logs
         ORDER BY created_at DESC
         LIMIT $1`,
        [limitCount]
      );
      res.rows.forEach((r) => {
        logs.push({
          id: r.id,
          timestamp: new Date(r.timestamp).toISOString(),
          ip_address: r.ip_address || '127.0.0.1',
          user_email: r.details?.split(':')[0] || 'admin@spnbd.com',
          action_type: r.action_type || 'SYSTEM_EVENT',
          details: r.details || 'Audit event logged',
        });
      });
    } catch (e) {
      // Empty logs
    }
  }

  return logs;
}
