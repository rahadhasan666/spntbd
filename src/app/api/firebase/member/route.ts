import { NextRequest, NextResponse } from 'next/server';
import {
  registerSpnMember,
  verifySpnMember,
  getAllSpnMembers,
  updateSpnMember,
  toggleSpnMemberProtinidhi,
  deleteSpnMember,
  getProtinidhiList,
} from '@/lib/spnMembers';

function getClientIp(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  return forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.fullName || !body.email || !body.phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone number are required.' },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(req);
    const origin = req.headers.get('origin') || 'http://localhost:3000';

    const member = await registerSpnMember({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      photoUrl: body.photoUrl,
      country: body.country,
      division: body.division,
      district: body.district,
      upazila: body.upazila,
      address: body.address,
      scoutUnit: body.scoutUnit,
      bsId: body.bsId,
      educationLevel: body.educationLevel,
      isProtinidhi: body.isProtinidhi,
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
    const protinidhiOnly = searchParams.get('protinidhi') === 'true';
    const district = searchParams.get('district');
    const query = searchParams.get('q')?.toLowerCase()?.trim();

    // 1. Single Member Verification / Lookup
    if (id) {
      const member = await verifySpnMember(id);
      if (!member) {
        return NextResponse.json({ verified: false, error: 'Member ID not found.' }, { status: 404 });
      }
      return NextResponse.json({
        verified: true,
        member,
      });
    }

    // 2. Protinidhi (Official Representatives) Filtered
    if (protinidhiOnly) {
      const protinidhiList = await getProtinidhiList(district || undefined);
      return NextResponse.json({
        success: true,
        members: protinidhiList,
        count: protinidhiList.length,
      });
    }

    // 3. All Members (with optional search query)
    let members = await getAllSpnMembers();
    if (query) {
      members = members.filter(
        (m) =>
          (m.fullName && m.fullName.toLowerCase().includes(query)) ||
          (m.email && m.email.toLowerCase().includes(query)) ||
          (m.phone && m.phone.toLowerCase().includes(query)) ||
          (m.bsId && m.bsId.toLowerCase().includes(query)) ||
          (m.memberId && m.memberId.toLowerCase().includes(query)) ||
          (m.district && m.district.toLowerCase().includes(query)) ||
          (m.scoutUnit && m.scoutUnit.toLowerCase().includes(query))
      );
    }

    return NextResponse.json({
      success: true,
      members,
      count: members.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to retrieve members' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { memberId, isProtinidhi, ...updates } = body;

    if (!memberId) {
      return NextResponse.json({ error: 'Member ID is required to update.' }, { status: 400 });
    }

    const clientIp = getClientIp(req);
    let updated;

    if (typeof isProtinidhi === 'boolean') {
      updated = await toggleSpnMemberProtinidhi(memberId, isProtinidhi, clientIp);
    } else {
      updated = await updateSpnMember(memberId, updates, clientIp);
    }

    if (!updated) {
      return NextResponse.json({ error: 'Member not found or update failed.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      member: updated,
      message: 'Member details successfully updated.',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update member' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Member ID is required to delete.' }, { status: 400 });
    }

    const clientIp = getClientIp(req);
    const success = await deleteSpnMember(id, clientIp);

    return NextResponse.json({
      success,
      message: `Member ${id} successfully removed.`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete member' }, { status: 500 });
  }
}
