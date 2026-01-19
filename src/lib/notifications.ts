import dbConnect from "@/lib/db";
import Notification from "@/models/Notification";

type NotificationType =
  | "NEW_ORDER"
  | "NEW_MESSAGE"
  | "LOW_STOCK"
  | "PAYMENT_RECEIVED"
  | "TASK_ASSIGNED"
  | "TASK_UPDATED"
  | "SYSTEM";

interface CreateNotificationParams {
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  forUser?: string; // Target specific user ID
  forRole?: "OWNER" | "ADMIN" | "WORKER"; // Target users with specific role
}

export async function createNotification({
  type,
  title,
  message,
  link,
  forUser,
  forRole,
}: CreateNotificationParams) {
  try {
    await dbConnect();

    const notification = await Notification.create({
      type,
      title,
      message,
      link,
      read: false,
      forUser,
      forRole,
    });

    // Emit to connected clients via Socket.IO
    const io = (global as any).io;
    if (io) {
      // Include targeting info in the emit so clients can filter
      io.emit("new-notification", {
        ...notification.toObject(),
        forUser,
        forRole,
      });
    }

    return notification;
  } catch (error) {
    console.error("Failed to create notification:", error);
    return null;
  }
}
