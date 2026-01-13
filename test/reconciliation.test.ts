// Run with: npx ts-node -r dotenv/config test/reconciliation.test.ts
import mongoose from 'mongoose';
import dbConnect from '../src/lib/db';
import Order from '../src/models/Order';
import Transaction from '../src/models/Transaction';
import User from '../src/models/User';
import { reconcileOrderPayment } from '../src/lib/payment-service';

async function runTest() {
  await dbConnect();
  console.log('Connected to DB');

  try {
    // 1. Setup: Create User and Order
    const user = await User.findOne({}); // Use existing user
    if (!user) throw new Error('No user found');

    const order = await Order.create({
      user: user._id,
      items: [],
      totalAmount: 30000,
      status: 'PENDING',
      amountPaid: 0
    });
    console.log('Created Order:', order._id, 'Total:', order.totalAmount);

    // 2. Test Payment 1: 15,000
    await Transaction.create({
      orderId: order._id,
      userId: user._id,
      amount: 15000,
      type: 'INCOME',
      status: 'COMPLETED'
    });
    console.log('Recorded Payment 1: 15,000');

    let reconciledOrder = await reconcileOrderPayment(order._id.toString());
    console.log('After Pay 1 -> Paid:', reconciledOrder.amountPaid, 'Status:', reconciledOrder.paymentStatus);
    
    if (reconciledOrder.amountPaid !== 15000) throw new Error('Fail: Paid amount mismatch 1');
    if (reconciledOrder.paymentStatus !== 'PARTIAL') throw new Error('Fail: Status mismatch 1');

    // 3. Test Payment 2: 5,000
    await Transaction.create({
      orderId: order._id,
      userId: user._id,
      amount: 5000,
      type: 'INCOME',
      status: 'COMPLETED'
    });
    console.log('Recorded Payment 2: 5,000');

    reconciledOrder = await reconcileOrderPayment(order._id.toString());
    console.log('After Pay 2 -> Paid:', reconciledOrder.amountPaid, 'Status:', reconciledOrder.paymentStatus);

    if (reconciledOrder.amountPaid !== 20000) throw new Error(`Fail: Paid amount is ${reconciledOrder.amountPaid}, expected 20000`);
    
    // 4. Test Payment 3: 10,000 (Full)
    await Transaction.create({
      orderId: order._id,
      userId: user._id,
      amount: 10000,
      type: 'INCOME',
      status: 'COMPLETED'
    });
    console.log('Recorded Payment 3: 10,000');

    reconciledOrder = await reconcileOrderPayment(order._id.toString());
    console.log('After Pay 3 -> Paid:', reconciledOrder.amountPaid, 'Status:', reconciledOrder.paymentStatus);

    if (reconciledOrder.amountPaid !== 30000) throw new Error('Fail: Paid amount mismatch 3');
    if (reconciledOrder.paymentStatus !== 'PAID') throw new Error('Fail: Status mismatch 3');

    // Cleanup
    await Order.findByIdAndDelete(order._id);
    await Transaction.deleteMany({ orderId: order._id });
    console.log('Test Passed & Cleanup Done');

  } catch (error) {
    console.error('Test Failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

runTest();
