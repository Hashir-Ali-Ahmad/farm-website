import { getCurrentUser } from '@/lib/api-auth';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { redirect } from 'next/navigation';
import OrdersClient from '@/components/orders/OrdersClient';

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/');
  }

  await dbConnect();
  const orders = await Order.find({ user: user.id })
    .populate('items.product')
    .sort({ createdAt: -1 })
    .lean();
    
  // Serialize for client
  const serializedOrders = JSON.parse(JSON.stringify(orders));

  return <OrdersClient initialOrders={serializedOrders} />;
}
