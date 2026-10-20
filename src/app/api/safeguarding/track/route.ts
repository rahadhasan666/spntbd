import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const refParam = url.searchParams.get('ref') || url.searchParams.get('trackingId');

    if (!refParam || !refParam.trim()) {
      return NextResponse.json(
        { found: false, error: 'Please enter a valid Case Reference or Tracking ID (e.g. SPN-SAFE-2026-1234)' },
        { status: 400 }
      );
    }

    const cleanRef = refParam.trim().toUpperCase();

    const caseRes = await pool.query(
      `SELECT case_reference, incident_type, severity, status, detailed_narrative,
              incident_date, incident_location, is_escalated, corrective_actions,
              created_at, updated_at
       FROM safeguarding_cases
       WHERE UPPER(TRIM(case_reference)) = $1`,
      [cleanRef]
    );

    if (caseRes.rowCount === 0) {
      return NextResponse.json(
        {
          found: false,
          error: `No report found matching Tracking ID: "${cleanRef}". Please verify the code and try again.`,
        },
        { status: 404 }
      );
    }

    const row = caseRes.rows[0];

    // Map raw status to standard user-facing statuses: pending, processing, approved, rejected
    let normalizedStatus: 'pending' | 'processing' | 'approved' | 'rejected' = 'pending';
    const rawStatus = (row.status || '').toLowerCase().trim();

    if (rawStatus === 'reported' || rawStatus === 'pending') {
      normalizedStatus = 'pending';
    } else if (rawStatus === 'processing' || rawStatus === 'triaged' || rawStatus === 'investigating') {
      normalizedStatus = 'processing';
    } else if (rawStatus === 'approved' || rawStatus === 'action_taken' || rawStatus === 'closed') {
      normalizedStatus = 'approved';
    } else if (rawStatus === 'rejected' || rawStatus === 'dismissed') {
      normalizedStatus = 'rejected';
    } else {
      normalizedStatus = 'processing';
    }

    const statusDescriptions = {
      pending: {
        en: 'Pending Review — Your report has been securely registered in the confidential database and is awaiting review by the Designated Safeguarding Lead.',
        bn: 'অপেক্ষমাণ — আপনার রিপোর্টটি সুরক্ষিতভাবে ডাটাবেজে জমা হয়েছে এবং সুরক্ষা কর্মকর্তার আনুষ্ঠানিক পর্যালোচনার অপেক্ষায় রয়েছে।',
      },
      processing: {
        en: 'Processing / Under Investigation — The incident is currently being investigated and evaluated in adherence to child protection protocols.',
        bn: 'তদন্তাধীন ও প্রক্রিয়াধীন — ঘটনাটি বর্তমানে সুরক্ষা কর্মকর্তা কর্তৃক সক্রিয়ভাবে তদন্ত এবং প্রমাণ যাচাই করা হচ্ছে।',
      },
      approved: {
        en: 'Approved & Resolved — Investigation completed. Necessary protective, corrective, and formal safeguarding measures have been approved and executed.',
        bn: 'গৃহীত ও কার্যকর — তদন্ত সম্পন্ন হয়েছে এবং যথাযথ সুরক্ষামূলক ও আনুষ্ঠানিক ব্যবস্থা গ্রহণপূর্বক অনুমোদন দেওয়া হয়েছে।',
      },
      rejected: {
        en: 'Rejected / Dismissed — Following comprehensive triage and assessment, the report could not be substantiated or was formally dismissed.',
        bn: 'বাতিল / খারিজ — বিস্তারিত পর্যবেক্ষণ ও যাচাই-বাছাই শেষে পর্যাপ্ত তথ্যের অভাব বা অপ্রাসঙ্গিকতার কারণে রিপোর্টটি খারিজ করা হয়েছে।',
      },
    };

    return NextResponse.json({
      found: true,
      case: {
        caseReference: row.case_reference,
        status: normalizedStatus,
        rawStatus: row.status,
        statusDescription: statusDescriptions[normalizedStatus],
        incidentType: row.incident_type ? row.incident_type.replace(/_/g, ' ') : 'General Incident',
        severity: row.severity,
        incidentDate: row.incident_date,
        incidentLocation: row.incident_location,
        isEscalated: row.is_escalated,
        correctiveActions: row.corrective_actions || null,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
    });
  } catch (err) {
    console.error('Safeguarding public tracking error:', err);
    return NextResponse.json({ found: false, error: 'Internal server error while searching report' }, { status: 500 });
  }
}
