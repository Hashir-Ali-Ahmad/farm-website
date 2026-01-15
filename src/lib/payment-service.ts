import dbConnect from '@/lib/db';
import Transaction from '@/models/Transaction';
import Order from '@/models/Order';
import mongoose from 'mongoose';
import { randomBytes } from 'crypto';

export async function generateReferenceNumber(): Promise<string> {
  const prefix = 'TXN';
  const timestamp = Date.now().toString().slice(-6);
  const random = randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export async function reconcileOrderPayment(orderId: string) {
  await dbConnect();

  // 1. Calculate total paid from transactions
  const result = await Transaction.aggregate([
    { 
      $match: { 
        orderId: typeof orderId === 'string' ? new mongoose.Types.ObjectId(orderId) : orderId,
        type: 'INCOME', // Only count income
        status: 'COMPLETED'
      } 
    },
    { 
      $group: { 
        _id: '$orderId', 
        totalPaid: { $sum: '$amount' } 
      } 
    }
  ]);

  const totalPaid = result[0]?.totalPaid || 0;

  // 2. Get Order to check total amount
  const order = await Order.findById(orderId);
  if (!order) throw new Error('Order not found');

  // 3. Determine Status
  let status = 'UNPAID';
  if (totalPaid >= order.totalAmount) {
    status = 'PAID';
  } else if (totalPaid > 0) {
    status = 'PARTIAL';
  }

  // 4. Update Order
  const updatedOrder = await Order.findByIdAndUpdate(
    orderId,
    { 
      amountPaid: totalPaid,
      paymentStatus: status
    },
    { new: true, runValidators: false, strict: false }
  ).populate('user', 'name email').populate('items.product');

  return updatedOrder;
}
