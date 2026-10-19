import { NextRequest, NextResponse } from 'next/server';
import { registerSpnMember, verifySpnMember } from '@/lib/spnMembers';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.fullName || !body.email || !body.phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone number are required.' },
        { status: 400 }
      );
    }

    const forwarded = req.headers.get('x-forwarded-for');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';
    const origin = req.headers.get('origin') || 'http://localhost:3000';

    const member = await registerSpnMember({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      photoUrl: body.photoUrl,
      category: body.category,
      chapter: body.chapter,
      emergencyContact: body.emergencyContact,
      bloodGroup: body.bloodGroup,
      clientIp,
      domain: origin,
    });

    return NextResponse.json({
      success: true,
      member,
      message: 'Member successfully enrolled and ID credential generated.',
    });
  } catch (err: any) {
    console.error('Member registration error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to register member' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Member ID is required.' }, { status: 400 });
    }

    const member = await verifySpnMember(id);
    if (!member) {
      return NextResponse.json({ verified: false, error: 'Member ID not found.' }, { status: 404 });
    }

    return NextResponse.json({
      verified: true,
      member,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Verification failed' }, { status: 500 });
  }
}
