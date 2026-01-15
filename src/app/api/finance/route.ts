import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Transaction from '@/models/Transaction';
import Order from '@/models/Order';
import '@/models/User'; // Ensure User model is registered
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(req: Request) {
  if (!await isAdmin()) return unauthorizedResponse();
  await dbConnect();

  const { searchParams } = new URL(req.url);
  const startDateParam = searchParams.get('startDate');
  const endDateParam = searchParams.get('endDate');

  try {
    const dateFilter: any = { type: 'INCOME', status: 'COMPLETED' };
    
    if (startDateParam || endDateParam) {
      dateFilter.createdAt = {};
      if (startDateParam) dateFilter.createdAt.$gte = new Date(startDateParam);
      if (endDateParam) {
        const end = new Date(endDateParam);
        end.setHours(23, 59, 59, 999); // End of day
        dateFilter.createdAt.$lte = end;
      }
    }

    // 1. Calculate Total Income (Based on filter)
    const incomeResult = await Transaction.aggregate([
      { $match: dateFilter },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalIncome = incomeResult[0]?.total || 0;

    // 2. Calculate Pending Payments (Snapshot - usually typically independent of time unless we track "pending at that time", but for simplicity keep it current pending)
    // Pending is "current state". Time travel for pending is hard without snapshots.
    // We will keep Pending as "Current Pending" regardless of date filter, or maybe filter orders created in that range?
    // Let's filter orders created in that range.
    const orderDateFilter: any = { status: { $ne: 'CANCELLED' }, paymentStatus: { $ne: 'PAID' } };
    if (startDateParam || endDateParam) {
      orderDateFilter.createdAt = {};
      if (startDateParam) orderDateFilter.createdAt.$gte = new Date(startDateParam);
      if (endDateParam) {
        const end = new Date(endDateParam);
        end.setHours(23, 59, 59, 999);
        orderDateFilter.createdAt.$lte = end;
      }
    }

    const orders = await Order.find(orderDateFilter);
    
    const pendingIncome = orders.reduce((acc, order) => {
      const pending = order.totalAmount - (order.amountPaid || 0);
      return acc + (pending > 0 ? pending : 0);
    }, 0);

    // 3. Get Recent Transactions (Filtered)
    const recentTransactions = await Transaction.find(dateFilter) // reusing the income filter but without type/status strictness? 
      // Wait, recentTransactions usually shows ALL types? 
      // Let's make a separate filter for transactions list that might include refunds etc if we had them.
      // But for now, let's use the same date range but allow all types/statuses? 
      // The user said "finances related to that date". Usually means "What happened".
      // Let's relax the type/status for the LIST, but keep date.
    
    const transactionListFilter: any = {};
    if (startDateParam || endDateParam) {
        transactionListFilter.createdAt = dateFilter.createdAt;
    }

    const recentTransactionsData = await Transaction.find(transactionListFilter)
      .sort({ createdAt: -1 })
      .limit(50) // Increased limit for filtered view
      .populate('userId', 'name email')
      .populate('orderId', '_id');

    // 4. Monthly Income (Trend)
    // If a date range is selected, the trend might show "Daily" trend within that range?
    // For now, let's keep the 6-month trend as "Context" unless the range is massive.
    // Actually, if user selects a range, maybe they want to see breakdown BY DAY?
    // Let's keep the standard 6-month trend for now to avoid complexity, or strictly filter it.
    // If I filter `monthlyStats` by the selected range, it might show just 1 bar.
    // Let's leave `monthlyStats` as "Historical Context" (last 6 months relative to NOW) strictly for the chart, 
    // UNLESS we want to make the chart dynamic. The user said "show finances related to that date".
    // I will keep the Monthly Chart as is (Last 6 Months) for context, but update the KPI cards and Transaction List.
    // This is a common pattern.

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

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
      recentTransactions: recentTransactionsData,
      monthlyStats
    });
  } catch (error) {
    console.error('Finance stats error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
