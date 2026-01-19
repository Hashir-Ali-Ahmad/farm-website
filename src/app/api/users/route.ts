import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import {
  isAdmin,
  isOwner,
  getCurrentUser,
  unauthorizedResponse,
} from "@/lib/api-auth";
import { z } from "zod";

const UserCreateSchema = z.object({
  name: z.string().min(1),
  email: z
    .string()
    .email()
    .refine((val) => val.endsWith("@gmail.com"), {
      message: "Email must be a @gmail.com address",
    }),
  role: z.enum(["OWNER", "ADMIN", "WORKER", "WHOLESALE", "RETAIL"]),
});

export async function GET() {
  if (!(await isAdmin())) return unauthorizedResponse();
  await dbConnect();
  const users = await User.find({}).sort({ createdAt: -1 });
  return NextResponse.json(users);
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return unauthorizedResponse();

  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return unauthorizedResponse();

    const body = await req.json();
    const validatedData = UserCreateSchema.parse(body);

    // RBAC: Only OWNER can create ADMIN or OWNER roles
    if (["ADMIN", "OWNER"].includes(validatedData.role)) {
      if (currentUser.role !== "OWNER") {
        return NextResponse.json(
          {
            error: "Only Owners can create Administrator or Owner accounts",
          },
          { status: 403 }
        );
      }
    }

    await dbConnect();

    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    const user = await User.create(validatedData);
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
