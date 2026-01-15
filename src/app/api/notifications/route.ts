import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Notification from "@/models/Notification";
import { isAdmin } from "@/lib/api-auth";

// GET - Fetch all notifications
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  const { searchParams } = new URL(req.url);
  const unreadOnly = searchParams.get("unread") === "true";
  const limit = parseInt(searchParams.get("limit") || "20");

  const filter = unreadOnly ? { read: false } : {};
  const notifications = await Notification.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  const unreadCount = await Notification.countDocuments({ read: false });

  return NextResponse.json({ notifications, unreadCount });
}

// POST - Create a new notification (internal use)
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const data = await req.json();

  const notification = await Notification.create(data);

  // Emit to connected admin clients via Socket.IO
  const io = (global as any).io;
  if (io) {
    io.emit("new-notification", notification);
  }

  return NextResponse.json(notification, { status: 201 });
}

// PATCH - Mark notifications as read
export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const { ids, markAll } = await req.json();

  if (markAll) {
    await Notification.updateMany({}, { read: true });
  } else if (ids && ids.length > 0) {
    await Notification.updateMany({ _id: { $in: ids } }, { read: true });
  }

  return NextResponse.json({ success: true });
}

// DELETE - Delete old notifications
export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (id) {
    await Notification.findByIdAndDelete(id);
  } else {
    // Delete read notifications older than 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await Notification.deleteMany({
      read: true,
      createdAt: { $lt: sevenDaysAgo },
    });
  }

  return NextResponse.json({ success: true });
}
