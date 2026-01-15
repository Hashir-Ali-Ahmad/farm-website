import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { isAdmin, isOwner, unauthorizedResponse } from '@/lib/api-auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAdmin()) return unauthorizedResponse();
  const { id } = await params;

  try {
    const { status } = await request.json();
    await dbConnect();
    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    const io = (global as any).io;
    if (io) io.emit('order-status-updated', order);

    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isOwner()) {
    return NextResponse.json({ error: 'Only Owners can delete orders' }, { status: 403 });
  }
  const { id } = await params;

  try {
    await dbConnect();
    const order = await Order.findByIdAndDelete(id);
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    
    const io = (global as any).io;
    if (io) io.emit('order-delete', id);

    return NextResponse.json({ message: 'Order deleted' });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}