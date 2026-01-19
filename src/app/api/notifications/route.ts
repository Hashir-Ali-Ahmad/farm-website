import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Notification from "@/models/Notification";
import { getCurrentUser, isAdmin } from "@/lib/api-auth";

// GET - Fetch notifications for the current user
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  const { searchParams } = new URL(req.url);
  const unreadOnly = searchParams.get("unread") === "true";
  const limit = parseInt(searchParams.get("limit") || "20");

  // Build filter based on user role
  // Admin/Owner see: global notifications + admin role notifications + their own
  // Worker sees: their own notifications + worker role notifications
  // Other users: only their own notifications

  let roleFilter: any = {};

  if (user.role === "ADMIN" || user.role === "OWNER") {
    // Admins see global (no forUser, no forRole), admin notifications, and their own
    roleFilter = {
      $or: [
        { forUser: { $exists: false }, forRole: { $exists: false } }, // Global
        { forRole: { $in: ["ADMIN", "OWNER"] } }, // Role-based
        { forUser: user.id }, // Personal
      ],
    };
  } else if (user.role === "WORKER") {
    // Workers see their own and worker role notifications
    roleFilter = {
      $or: [
        { forRole: "WORKER" }, // All worker notifications
        { forUser: user.id }, // Personal
      ],
    };
  } else {
    // Regular users only see their own notifications
    roleFilter = { forUser: user.id };
  }

  const filter = unreadOnly ? { ...roleFilter, read: false } : roleFilter;

  const notifications = await Notification.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  const unreadCount = await Notification.countDocuments({
    ...roleFilter,
    read: false,
  });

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
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const { ids, markAll } = await req.json();

  if (markAll) {
    // Only mark notifications the user can see as read
    if (user.role === "ADMIN" || user.role === "OWNER") {
      await Notification.updateMany(
        {
          $or: [
            { forUser: { $exists: false }, forRole: { $exists: false } },
            { forRole: { $in: ["ADMIN", "OWNER"] } },
            { forUser: user.id },
          ],
        },
        { read: true }
      );
    } else if (user.role === "WORKER") {
      await Notification.updateMany(
        { $or: [{ forRole: "WORKER" }, { forUser: user.id }] },
        { read: true }
      );
    } else {
      await Notification.updateMany({ forUser: user.id }, { read: true });
    }
  } else if (ids && ids.length > 0) {
    await Notification.updateMany({ _id: { $in: ids } }, { read: true });
  }

  return NextResponse.json({ success: true });
}

// DELETE - Delete notifications
export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (id) {
    await Notification.findByIdAndDelete(id);
  } else if (user.role === "ADMIN" || user.role === "OWNER") {
    // Delete read notifications older than 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await Notification.deleteMany({
      read: true,
      createdAt: { $lt: sevenDaysAgo },
    });
  }

  return NextResponse.json({ success: true });
}
