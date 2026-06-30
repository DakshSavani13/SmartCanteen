import { NextResponse } from 'next/server';
import { getOrders, addOrder } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const data = await getOrders();
  let orders = data.orders || [];

  // Students only see their own orders
  if (session.role !== 'staff') {
    orders = orders.filter(o => o.userId === session.id);
  }

  // Sort by most recent first
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return NextResponse.json({ orders });
}

export async function POST(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const body = await request.json();
  const { items, subtotal, tax, total, paymentMethod } = body;

  if (!items || items.length === 0) {
    return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
  }

  const newOrder = await addOrder({
    userId: session.id,
    userName: session.name,
    items,
    subtotal,
    tax,
    total,
    paymentMethod: paymentMethod || 'cash',
  });

  return NextResponse.json({ order: newOrder }, { status: 201 });
}
