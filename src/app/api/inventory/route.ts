import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Inventory from '@/models/Inventory';
import '@/models/Product'; // Ensure Product model is registered for populate
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';
import { z } from 'zod';

const InventoryUpdateSchema = z.object({
  productId: z.string(),
  quantity: z.number().min(0),
});

export async function GET() {
  await dbConnect();
  const inventory = await Inventory.find({}).populate('product');
  return NextResponse.json(inventory);
}

export async function POST(req: Request) {
  if (!await isAdmin()) return unauthorizedResponse();

  try {
    const body = await req.json();
    const { productId, quantity } = InventoryUpdateSchema.parse(body);

    await dbConnect();
    const inventory = await Inventory.findOneAndUpdate(
      { product: productId },
      { quantity },
      { upsert: true, new: true }
    );

    const io = (global as any).io;
    console.log('Inventory API - Socket IO available:', !!io);
    if (io) {
      io.emit('inventory-update', inventory);
    }

    return NextResponse.json(inventory);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
