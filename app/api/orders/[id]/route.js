import { NextResponse } from 'next/server';
import { updateOrderStatus } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(request, { params }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { id } = await params;
  const { status } = await request.json();

  const validStatuses = ['placed', 'preparing', 'ready', 'collected', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  // Students can only cancel their own orders that are still in 'placed' status
  if (session.role !== 'staff') {
    if (status !== 'cancelled') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    // Verify the order belongs to this student and is still 'placed'
    const { getOrderById } = await import('@/lib/db');
    const order = await getOrderById(id);
    if (!order || order.userId !== session.id) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (order.status !== 'placed') {
      return NextResponse.json({ error: 'Cannot cancel — order is already being prepared' }, { status: 400 });
    }
  }

  const updated = await updateOrderStatus(id, status);
  if (!updated) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  return NextResponse.json({ order: updated });
}
