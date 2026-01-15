import dbConnect from "@/lib/db";
import Notification from "@/models/Notification";

type NotificationType =
  | "NEW_ORDER"
  | "NEW_MESSAGE"
  | "LOW_STOCK"
  | "PAYMENT_RECEIVED"
  | "NEW_USER"
  | "SYSTEM";

interface CreateNotificationParams {
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}

export async function createNotification({
  type,
  title,
  message,
  link,
}: CreateNotificationParams) {
  try {
    await dbConnect();

    const notification = await Notification.create({
      type,
      title,
      message,
      link,
      read: false,
    });

    // Emit to connected clients via Socket.IO
    const io = (global as any).io;
    if (io) {
      io.emit("new-notification", notification);
    }

    return notification;
  } catch (error) {
    console.error("Failed to create notification:", error);
    return null;
  }
}
