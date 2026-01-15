import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 characters")
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message cannot exceed 1000 characters"),
});

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();
    const validationResult = contactSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validationResult.error.format() },
        { status: 400 }
      );
    }

    const { name, email, phone, message } = validationResult.data;

    const inquiry = await Inquiry.create({
      name,
      email,
      phone,
      message,
    });

    const io = (global as any).io;
    if (io) {
      io.emit("new-message", inquiry);
    }

    // Create notification for new message
    await createNotification({
      type: "NEW_MESSAGE",
      title: "New Contact Message",
      message: `${name} sent a message: "${message.substring(0, 50)}${
        message.length > 50 ? "..." : ""
      }"`,
      link: "/admin?tab=messages",
    });

    return NextResponse.json(
      { message: "Message sent successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
