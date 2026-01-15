import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";

export async function isAdmin() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'ADMIN' && user.role !== 'OWNER')) {
    return false;
  }
  return true;
}

export async function isOwner() {
  const user = await getCurrentUser();
  return user?.role === 'OWNER';
}

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  await dbConnect();
  const user = await User.findById(session.user.id);
  
  if (!user || user.status === 'BANNED') {
    return null;
  }

  // Return the DB user object (or merge with session if needed, but DB is source of truth)
  // Ensure we return an object compatible with what consumers expect (id, role, etc)
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    status: user.status
  };
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
