import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Task from "@/models/Task";
import { getCurrentUser, isAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { createNotification } from "@/lib/notifications";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return unauthorizedResponse();

  // Await params for Next.js 15 compatibility
  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;

  try {
    const body = await req.json();
    const { status, notes } = body;
    await dbConnect();

    const task = await Task.findById(id).populate("assignedBy", "id");
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Role check: Worker can only update status of their own tasks.
    // Admin/Owner can update anything.
    const isWorker =
      user.role === "WORKER" && task.assignedTo.toString() === user.id;
    const isManager = user.role === "ADMIN" || user.role === "OWNER";

    if (!isWorker && !isManager) {
      return unauthorizedResponse();
    }

    const oldStatus = task.status;
    if (status) task.status = status;
    if (notes) task.notes = notes;

    await task.save();

    // Notify Admin/Owner if worker updates the status
    if (isWorker && status && status !== oldStatus) {
      let notificationTitle = "";
      let notificationMessage = "";

      if (status === "IN_PROGRESS") {
        notificationTitle = "🚀 Task Started";
        notificationMessage = `${user.name} has started working on "${task.title}". Task is now in progress.`;
      } else if (status === "COMPLETED") {
        notificationTitle = "✅ Task Completed";
        notificationMessage = `${user.name} has completed the task "${task.title}". Great work!`;
      } else {
        notificationTitle = `Task ${status.replace("_", " ")}`;
        notificationMessage = `Worker ${user.name} marked task "${
          task.title
        }" as ${status.replace("_", " ")}`;
      }

      await createNotification({
        type: "TASK_UPDATED",
        title: notificationTitle,
        message: notificationMessage,
        link: "/admin",
        forRole: "ADMIN", // Target admins/owners
      });
    }

    // Populate for real-time updates
    const updatedTask = await Task.findById(id)
      .populate("assignedTo", "name email image")
      .populate("assignedBy", "name")
      .populate("orderId", "status totalAmount customerName");

    // Emit task update for real-time sync
    const io = (global as any).io;
    if (io) {
      io.emit("task-update", updatedTask);
    }

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error("Error updating task:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  if (!(await isAdmin())) return unauthorizedResponse();

  // Await params for Next.js 15 compatibility
  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;

  try {
    await dbConnect();
    await Task.findByIdAndDelete(id);

    // Emit task deletion for real-time sync
    const io = (global as any).io;
    if (io) {
      io.emit("task-delete", id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting task:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
