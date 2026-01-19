import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import {
  isAdmin,
  isOwner,
  unauthorizedResponse,
  getCurrentUser,
} from "@/lib/api-auth";
import { createNotification } from "@/lib/notifications";

// GET - Get single order (for tracking page)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await dbConnect();

    const order = await Order.findById(id)
      .populate("user", "name email")
      .populate("items.product", "name image")
      .lean();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check if user owns this order or is admin
    const user = await getCurrentUser();
    const isAdminUser = user?.role === "ADMIN" || user?.role === "OWNER";
    const isOrderOwner = user && order.user.toString() === user.id;

    if (!isAdminUser && !isOrderOwner) {
      // For public tracking, return limited info
      return NextResponse.json({
        _id: order._id,
        status: order.status,
        statusHistory: order.statusHistory,
        estimatedDelivery: order.estimatedDelivery,
        createdAt: order.createdAt,
        // Hide sensitive details
        itemCount: order.items.length,
        shippingDetails: {
          name: order.shippingDetails.name,
          // Mask contact and address for privacy
        },
      });
    }

    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PATCH - Update order status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return unauthorizedResponse();
  const { id } = await params;

  try {
    const { status, note, estimatedDelivery } = await request.json();
    await dbConnect();

    const order = await Order.findById(id);
    if (!order)
      return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const previousStatus = order.status;

    // Update status
    order.status = status;

    // Initialize statusHistory if it doesn't exist (for existing orders)
    if (!order.statusHistory) {
      order.statusHistory = [];
    }

    // Add to status history
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || getStatusNote(status),
    });

    // Update estimated delivery if provided
    if (estimatedDelivery) {
      order.estimatedDelivery = new Date(estimatedDelivery);
    }

    await order.save();

    // Emit socket event for real-time updates
    const io = (global as any).io;
    if (io) {
      io.emit("order-status-updated", order);
      // Emit to specific order room for tracking page
      io.emit(`order-${id}-update`, order);
    }

    // Create notification if status changed significantly
    if (previousStatus !== status) {
      await createNotification({
        type: "SYSTEM",
        title: "Order Status Updated",
        message: `Order #${id.slice(
          -6
        )} changed from ${previousStatus} to ${status}`,
        link: "/admin?tab=orders",
      });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete order
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isOwner())) {
    return NextResponse.json(
      { error: "Only Owners can delete orders" },
      { status: 403 }
    );
  }
  const { id } = await params;

  try {
    await dbConnect();
    const order = await Order.findByIdAndDelete(id);
    if (!order)
      return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const io = (global as any).io;
    if (io) io.emit("order-delete", id);

    return NextResponse.json({ message: "Order deleted" });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Helper to generate status notes
function getStatusNote(status: string): string {
  const notes: Record<string, string> = {
    PENDING: "Order is awaiting confirmation",
    CONFIRMED: "Order has been confirmed",
    PROCESSING: "Order is being prepared",
    ORDER_FILLED: "All items have been packed",
    READY_FOR_PICKUP: "Order is ready for pickup/dispatch",
    SHIPPED: "Order is out for delivery",
    DELIVERED: "Order has been delivered",
    CANCELLED: "Order was cancelled",
  };
  return notes[status] || "Status updated";
}
