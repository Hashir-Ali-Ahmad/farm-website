import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';
import { z } from 'zod';

const ProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  category: z.enum(['poultry', 'goat', 'cow']),
  price: z.number().min(0),
  wholesalePrice: z.number().min(0).optional(),
  unit: z.string().default('kg'),
  moq: z.number().min(1).default(1),
  image: z.string().optional(),
});

export async function GET() {
  await dbConnect();
  const products = await Product.find({}).sort({ createdAt: -1 });
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  if (!await isAdmin()) return unauthorizedResponse();

  try {
    const body = await req.json();
    const validatedData = ProductSchema.parse(body);

    await dbConnect();
    const product = await Product.create(validatedData);

    const io = (global as any).io;
    if (io) {
      io.emit('product-update', product);
    }

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
