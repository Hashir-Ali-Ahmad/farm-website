import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Inquiry from '@/models/Inquiry';
import { isAdmin } from '@/lib/api-auth';

export async function GET() {
  try {
    const admin = await isAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const inquiries = await Inquiry.find({}).sort({ createdAt: -1 });
    
    return NextResponse.json(inquiries);
  } catch (error) {
    console.error('Inquiries API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
