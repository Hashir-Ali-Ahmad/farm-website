import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { isAdmin, isOwner, getCurrentUser, unauthorizedResponse } from '@/lib/api-auth';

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
    const currentUser = await getCurrentUser();
    if (!currentUser) return unauthorizedResponse();

    const body = await req.json();
    console.log('PATCH User:', id, body); // Debug log

    // RBAC Checks for Role Updates
    if (body.role && ['ADMIN', 'OWNER'].includes(body.role)) {
      if (currentUser.role !== 'OWNER') {
        return NextResponse.json({ 
          error: 'Only Owners can assign Administrator or Owner roles' 
        }, { status: 403 });
      }
    }

    await dbConnect();
    
    // Check target user checks
    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 1. Protection against Non-Owners modifying Owners
    if (targetUser.role === 'OWNER' && currentUser.role !== 'OWNER') {
       return NextResponse.json({ 
          error: 'You cannot modify an Owner account' 
        }, { status: 403 });
    }

    // 2. Protection against banning/unbanning Owners (Self or Others)
    if (targetUser.role === 'OWNER' && body.status) {
      return NextResponse.json({ 
        error: 'Owner accounts cannot be banned or unbanned' 
      }, { status: 403 });
    }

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
  if (!await isOwner()) {
    return NextResponse.json({ error: 'Only Owners can delete users' }, { status: 403 });
  }
  
  // Await params if it's a promise (Next.js 15+ compatibility)
  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;

  try {
    console.log('DELETE User:', id); // Debug log
    await dbConnect();
    
    // Check user before deletion
    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Prevent deleting Owners
    if (targetUser.role === 'OWNER') {
      return NextResponse.json({ 
        error: 'Owner accounts cannot be deleted' 
      }, { status: 403 });
    }

    await User.findByIdAndDelete(id);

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
