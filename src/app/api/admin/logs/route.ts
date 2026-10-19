import { NextRequest, NextResponse } from 'next/server';
import { recordActivityLog, fetchRecentActivityLogs } from '@/lib/activityLogger';

export async function GET(req: NextRequest) {
  try {
    const logs = await fetchRecentActivityLogs(100);
    return NextResponse.json({ logs });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch logs' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'Unknown';

    const log = await recordActivityLog({
      user_email: body.user_email || 'anonymous',
      ip_address: body.ip_address || clientIp,
      action_type: body.action_type || 'ACTIVITY',
      details: body.details || '',
      user_agent: userAgent,
    });

    return NextResponse.json({ success: true, log });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to record log' }, { status: 500 });
  }
}
