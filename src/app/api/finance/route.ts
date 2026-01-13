import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Transaction from '@/models/Transaction';
import Order from '@/models/Order';
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';

export async function GET() {
  if (!await isAdmin()) return unauthorizedResponse();
  await dbConnect();

  try {
    // 1. Calculate Total Income (Real money received)
    const incomeResult = await Transaction.aggregate([
      { $match: { type: 'INCOME', status: 'COMPLETED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalIncome = incomeResult[0]?.total || 0;

    // 2. Calculate Pending Payments (Expected money)
    // Find orders that are NOT cancelled and paymentStatus is NOT PAID
    const orders = await Order.find({
      status: { $ne: 'CANCELLED' },
      paymentStatus: { $ne: 'PAID' }
    });
    
    const pendingIncome = orders.reduce((acc, order) => {
      const pending = order.totalAmount - (order.amountPaid || 0);
      return acc + (pending > 0 ? pending : 0);
    }, 0);

    // 3. Get Recent Transactions
    const recentTransactions = await Transaction.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('userId', 'name email')
      .populate('orderId', '_id');

    // 4. Monthly Income (Last 6 months) - Simple aggregation
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    // Debug: Check count
    const count = await Transaction.countDocuments({
        type: 'INCOME', 
        status: 'COMPLETED',
        createdAt: { $gte: sixMonthsAgo }
    });
    console.log('Transactions in last 6 months:', count);

    const monthlyStats = await Transaction.aggregate([
      { 
        $match: { 
          type: 'INCOME', 
          status: 'COMPLETED',
          createdAt: { $gte: sixMonthsAgo }
        } 
      },
      {
        $group: {
          _id: { 
            month: { $month: "$createdAt" }, 
            year: { $year: "$createdAt" } 
          },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    return NextResponse.json({
      totalIncome,
      pendingIncome,
      recentTransactions,
      monthlyStats
    });
  } catch (error) {
    console.error('Finance stats error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
