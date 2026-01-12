import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { isAdmin, unauthorizedResponse } from '@/lib/api-auth';
import { z } from 'zod';

const ProductUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  category: z.enum(['poultry', 'goat', 'cow']).optional(),
  price: z.number().min(0).optional(),
  wholesalePrice: z.number().min(0).optional(),
  unit: z.string().optional(),
  moq: z.number().min(1).optional(),
  image: z.string().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await dbConnect();
  const product = await Product.findById(id);
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAdmin()) return unauthorizedResponse();
  const { id } = await params;

  try {
    const body = await request.json();
    const validatedData = ProductUpdateSchema.parse(body);

    await dbConnect();
    const product = await Product.findByIdAndUpdate(id, validatedData, { new: true });
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    const io = (global as any).io;
    if (io) {
      io.emit('product-update', product);
    }

    return NextResponse.json(product);
  } catch (error) {
    if (error instanceof z.ZodError) {
        return NextResponse.json({ error: error.issues }, { status: 400 });
      }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAdmin()) return unauthorizedResponse();
  const { id } = await params;
  
  await dbConnect();
  const product = await Product.findByIdAndDelete(id);
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

  const io = (global as any).io;
  if (io) {
    io.emit('product-delete', id);
  }

  return NextResponse.json({ message: 'Product deleted' });
}
