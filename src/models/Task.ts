import mongoose, { Schema, model, models } from "mongoose";

const TaskSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    status: {
      type: String,
      enum: ["OPEN", "IN_PROGRESS", "COMPLETED"],
      default: "OPEN",
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },
    dueDate: { type: Date },
    customerDetails: {
      name: { type: String },
      contact: { type: String },
      address: { type: String },
    },
    // Order details for delivery tasks
    orderDetails: {
      items: [
        {
          name: { type: String },
          quantity: { type: Number },
          price: { type: Number },
        },
      ],
      totalAmount: { type: Number },
      amountPaid: { type: Number },
      amountPending: { type: Number },
      paymentStatus: { type: String },
    },
    notes: { type: String },
  },
  { timestamps: true }
);

const Task = models.Task || model("Task", TaskSchema);

export default Task;
