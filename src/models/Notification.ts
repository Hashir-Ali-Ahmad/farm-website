import mongoose, { Schema, models, model } from "mongoose";

export interface INotification {
  _id: string;
  type:
    | "NEW_ORDER"
    | "NEW_MESSAGE"
    | "LOW_STOCK"
    | "PAYMENT_RECEIVED"
    | "NEW_USER"
    | "TASK_ASSIGNED"
    | "TASK_UPDATED"
    | "SYSTEM";
  title: string;
  message: string;
  link?: string;
  read: boolean;
  forUser?: mongoose.Types.ObjectId; // Target specific user
  forRole?: string; // Target users with specific role (ADMIN, OWNER, WORKER)
  createdAt: Date;
  expiresAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    type: {
      type: String,
      enum: [
        "NEW_ORDER",
        "NEW_MESSAGE",
        "LOW_STOCK",
        "PAYMENT_RECEIVED",
        "NEW_USER",
        "TASK_ASSIGNED",
        "TASK_UPDATED",
        "SYSTEM",
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    read: { type: Boolean, default: false },
    forUser: { type: Schema.Types.ObjectId, ref: "User" },
    forRole: { type: String, enum: ["OWNER", "ADMIN", "WORKER"] },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      index: { expires: 0 },
    },
  },
  { timestamps: true }
);

// Index for efficient user/role queries
notificationSchema.index({ forUser: 1, createdAt: -1 });
notificationSchema.index({ forRole: 1, createdAt: -1 });

export default models.Notification ||
  model<INotification>("Notification", notificationSchema);
