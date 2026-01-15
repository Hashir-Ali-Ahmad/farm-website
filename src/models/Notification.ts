import mongoose, { Schema, models, model } from "mongoose";

export interface INotification {
  _id: string;
  type:
    | "NEW_ORDER"
    | "NEW_MESSAGE"
    | "LOW_STOCK"
    | "PAYMENT_RECEIVED"
    | "NEW_USER"
    | "SYSTEM";
  title: string;
  message: string;
  link?: string;
  read: boolean;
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
        "SYSTEM",
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    read: { type: Boolean, default: false },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      index: { expires: 0 }, // TTL index - deletes when expiresAt is reached
    },
  },
  { timestamps: true }
);

export default models.Notification ||
  model<INotification>("Notification", notificationSchema);
