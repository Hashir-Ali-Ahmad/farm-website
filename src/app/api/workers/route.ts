import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { isAdmin, unauthorizedResponse } from "@/lib/api-auth";

export async function GET() {
  if (!(await isAdmin())) return unauthorizedResponse();

  try {
    await dbConnect();
    const workers = await User.find({
      role: { $in: ["WORKER", "ADMIN", "OWNER"] },
      status: "ACTIVE",
    }).select("name email role image");

    return NextResponse.json(workers);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
