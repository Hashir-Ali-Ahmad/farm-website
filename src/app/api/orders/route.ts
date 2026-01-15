import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Inventory from "@/models/Inventory";
import "@/models/User"; // Ensure User model is registered
import { getCurrentUser } from "@/lib/api-auth";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";
import { formatCurrency } from "@/lib/format";

const OrderItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().min(1),
});

const ShippingDetailsSchema = z.object({
  name: z.string().min(1, "Name is required"),
  contact: z.string().min(1, "Contact number is required"),
  address: z.string().min(1, "Address is required"),
});

const OrderSchema = z.object({
  items: z.array(OrderItemSchema).min(1),
  shippingDetails: ShippingDetailsSchema,
});

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await dbConnect();

  let orders;
  if (user.role === "ADMIN" || user.role === "OWNER") {
    orders = await Order.find({})
      .populate("user", "name email")
      .populate("items.product")
      .sort({ createdAt: -1 });
  } else {
    orders = await Order.find({ user: user.id })
      .populate("items.product")
      .sort({ createdAt: -1 });
  }

  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { items, shippingDetails } = OrderSchema.parse(body);

    await dbConnect();

    let totalAmount = 0;
    const orderItems = [];

    // Validate items and check stock
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${item.productId}` },
          { status: 404 }
        );
      }

      // Check MOQ
      if (item.quantity < product.moq) {
        return NextResponse.json(
          {
            error: `Quantity for ${product.name} is below MOQ of ${product.moq}`,
          },
          { status: 400 }
        );
      }

      // Check Inventory
      const inventory = await Inventory.findOne({ product: product._id });
      if (!inventory || inventory.quantity < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.name}`,
          },
          { status: 400 }
        );
      }

      // Determine price
      const price =
        user.role === "WHOLESALE" && product.wholesalePrice
          ? product.wholesalePrice
          : product.price;

      totalAmount += price * item.quantity;
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price,
        name: product.name,
      });
    }

    // Create Order
    const order = await Order.create({
      user: user.id,
      customerName: user.name,
      customerEmail: user.email,
      items: orderItems,
      totalAmount,
      status: "PENDING", // Or CONFIRMED if payment not required
      shippingDetails,
    });

    const io = (global as any).io;

    // Deduct Inventory and check for low stock
    for (const item of orderItems) {
      const updatedInventory = await Inventory.findOneAndUpdate(
        { product: item.product },
        { $inc: { quantity: -item.quantity } },
        { new: true }
      );

      if (io && updatedInventory) {
        io.emit("inventory-update", updatedInventory);

        // Create low stock notification if quantity is below 10
        if (updatedInventory.quantity < 10 && updatedInventory.quantity > 0) {
          await createNotification({
            type: "LOW_STOCK",
            title: "Low Stock Alert",
            message: `${item.name} is running low (${updatedInventory.quantity} left)`,
            link: "/admin?tab=inventory",
          });
        }
      }
    }

    // Populate order for response and socket
    const populatedOrder = await Order.findById(order._id)
      .populate("user", "name email")
      .populate("items.product");

    // Emit Socket Event
    if (io) {
      io.emit("new-order", populatedOrder);
    }

    // Create new order notification
    await createNotification({
      type: "NEW_ORDER",
      title: "New Order Received",
      message: `${user.name} placed an order worth ${formatCurrency(
        totalAmount
      )}`,
      link: "/admin?tab=orders",
    });

    return NextResponse.json(populatedOrder, { status: 201 });
  } catch (error) {
    console.error(error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
