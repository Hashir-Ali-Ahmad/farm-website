import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';
import { z } from 'zod';

const UserCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['ADMIN', 'WHOLESALE', 'RETAIL']),
});

export async function GET() {
  if (!await isAdmin()) return unauthorizedResponse();
  await dbConnect();
  const users = await User.find({}).sort({ createdAt: -1 });
  return NextResponse.json(users);
}

export async function POST(req: Request) {
  if (!await isAdmin()) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validatedData = UserCreateSchema.parse(body);

    await dbConnect();
    
    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    const user = await User.create(validatedData);
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
