import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Transaction from '@/models/Transaction';
import Order from '@/models/Order';
import User from '@/models/User';
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';
import { generateReferenceNumber, reconcileOrderPayment } from '@/lib/payment-service';

export async function POST(req: Request) {
  if (!await isAdmin()) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { orderId, userId, amount, paymentMethod } = body;
    let { reference } = body;

    if (!orderId || !amount) {
      return NextResponse.json({ error: 'Order ID and Amount are required' }, { status: 400 });
    }

    await dbConnect();

    // Validate Order exists
    const currentOrder = await Order.findById(orderId);
    if (!currentOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Generate Reference if missing
    if (!reference) {
      reference = await generateReferenceNumber();
    }

    // Fetch user for snapshot
    let userSnapshot = null;
    if (userId) {
      try {
        console.log('Fetching user:', userId);
        userSnapshot = await User.findById(userId);
      } catch (e) {
        console.log('User fetch failed (expected if deleted):', e);
      }
    }

    // Use Order snapshots as fallback if User is deleted
    const snapshotName = userSnapshot?.name || currentOrder.customerName || 'Deleted User';
    const snapshotEmail = userSnapshot?.email || currentOrder.customerEmail || 'N/A';

    console.log('Creating transaction with:', { orderId, userId, amount });

    // 1. Create Transaction
    const transaction = await Transaction.create({
      orderId,
      userId: userSnapshot ? userId : undefined, // Only link if user exists
      customerName: snapshotName,
      customerEmail: snapshotEmail,
      amount,
      type: 'INCOME',
      status: 'COMPLETED',
      paymentMethod,
      reference
    });

    console.log('Transaction created:', transaction._id);

    // 2. Reconcile Order Payment (Source of Truth)
    // This function now returns the populated order
    console.log('Reconciling order:', orderId);
    const updatedOrder = await reconcileOrderPayment(orderId);
    console.log('Reconciliation done');

    // Emit socket event for real-time updates
    const io = (global as any).io;
    if (io && updatedOrder) {
      io.emit('order-update', updatedOrder);
    }

    return NextResponse.json(transaction, { status: 201 });
  } catch (error: any) {
    console.error('Transaction creation error FULL:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}