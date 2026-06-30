import { NextResponse } from 'next/server';
import { updateMultipleOrderStatuses } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(request) {
  const session = await getSession();
  if (!session || session.role !== 'staff') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { orderIds, status } = await request.json();

  const validStatuses = ['placed', 'preparing', 'ready', 'collected', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  if (!Array.isArray(orderIds) || orderIds.length === 0) {
    return NextResponse.json({ error: 'No orders specified' }, { status: 400 });
  }

  await updateMultipleOrderStatuses(orderIds, status);
  return NextResponse.json({ success: true, updated: orderIds.length });
}
