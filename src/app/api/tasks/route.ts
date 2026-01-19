import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Task from "@/models/Task";
import User from "@/models/User";
import { getCurrentUser, isAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { createNotification } from "@/lib/notifications";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const mine = searchParams.get("mine") === "true";

    let query: any = {};

    // If 'mine' is requested, only show tasks assigned to the user regardless of role
    if (mine) {
      query.assignedTo = user.id;
    } else if (user.role === "WORKER") {
      // Workers can ONLY see their assigned tasks
      query.assignedTo = user.id;
    } else if (user.role !== "ADMIN" && user.role !== "OWNER") {
      // Other roles cannot see tasks
      return unauthorizedResponse();
    }

    if (status) query.status = status;

    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .populate("assignedTo", "name email image")
      .populate("assignedBy", "name")
      .populate("orderId", "status totalAmount customerName");

    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "OWNER")) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json();
    console.log(
      "Creating task - received body:",
      JSON.stringify(body, null, 2)
    );
    await dbConnect();

    const task = await Task.create({
      ...body,
      assignedBy: user.id,
    });
    console.log("Task created:", JSON.stringify(task, null, 2));
    // Populate the task for real-time updates
    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email image")
      .populate("assignedBy", "name")
      .populate("orderId", "status totalAmount customerName");

    // Emit task creation for real-time updates
    const io = (global as any).io;
    if (io) {
      io.emit("task-update", populatedTask);
    }

    // Get worker name for notification
    const worker = await User.findById(body.assignedTo);
    const workerName = worker?.name || "Worker";

    // Notify the worker about the new task (targeted to specific worker)
    await createNotification({
      type: "TASK_ASSIGNED",
      title: "📋 New Task Assigned to You",
      message: `"${task.title}" has been assigned to you by ${
        user.name
      }. Priority: ${task.priority || "MEDIUM"}`,
      link: "/profile",
      forUser: body.assignedTo, // Target the specific worker
    });

    return NextResponse.json(populatedTask, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
