import mongoose, { Schema, model, models } from "mongoose";

// Status history entry
const StatusHistorySchema = new Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    customerName: { type: String }, // Snapshot
    customerEmail: { type: String }, // Snapshot
    items: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true }, // Price at time of order
        name: { type: String }, // Snapshot of name
      },
    ],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "ORDER_FILLED",
        "READY_FOR_PICKUP",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
      ],
      default: "PENDING",
    },
    statusHistory: [StatusHistorySchema], // Track all status changes
    estimatedDelivery: { type: Date }, // Estimated delivery date
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PARTIAL", "PAID"],
      default: "UNPAID",
    },
    amountPaid: { type: Number, default: 0 },
    paymentMethod: { type: String },
    shippingDetails: {
      name: { type: String, required: true },
      contact: { type: String, required: true },
      address: { type: String, required: true },
    },
  },
  { timestamps: true }
);

// Add initial status to history when order is created
OrderSchema.pre("save", function (next) {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
      note: "Order placed",
    });
  }
  next();
});

const Order = models.Order || model("Order", OrderSchema);

export default Order;
