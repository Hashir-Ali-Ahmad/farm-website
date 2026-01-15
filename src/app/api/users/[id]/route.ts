import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';

import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  if (!await isAdmin()) return unauthorizedResponse();
  
  // Await params if it's a promise (Next.js 15+ compatibility)
  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;

  try {
    const body = await req.json();
    console.log('PATCH User:', id, body); // Debug log

    await dbConnect();
    
    // Using strict: false to allow updates even if schema is cached/stale in dev mode
    const user = await User.findByIdAndUpdate(id, body, { new: true, runValidators: false, strict: false });
    if (!user) {
      console.log('User not found during update:', id);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Emit socket event for real-time updates
    const io = (global as any).io;
    if (io) {
      io.emit('user-update', user);
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  if (!await isAdmin()) return unauthorizedResponse();
  
  // Await params if it's a promise (Next.js 15+ compatibility)
  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;

  try {
    console.log('DELETE User:', id); // Debug log
    await dbConnect();
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      console.log('User not found during delete:', id);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Terminate user sessions (NextAuth)
    const client = await clientPromise;
    const sessionsCollection = client.db().collection("sessions");
    await sessionsCollection.deleteMany({ userId: new ObjectId(id) });

    // Emit socket event for real-time updates
    const io = (global as any).io;
    if (io) {
      io.emit('user-delete', id);
    }

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
