import { NextResponse } from 'next/server';
import { updateMenuItem, deleteMenuItem } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(request, { params }) {
  const session = await getSession();
  if (!session || session.role !== 'staff') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const updated = await updateMenuItem(id, body);

  if (!updated) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  return NextResponse.json({ item: updated });
}

export async function DELETE(request, { params }) {
  const session = await getSession();
  if (!session || session.role !== 'staff') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await params;
  await deleteMenuItem(id);
  return NextResponse.json({ success: true });
}
