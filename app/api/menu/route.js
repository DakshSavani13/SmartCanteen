import { NextResponse } from 'next/server';
import { getMenu, addMenuItem } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(request) {
  const items = await getMenu();
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');

  let filtered = items;
  if (category && category !== 'All') {
    filtered = items.filter(i => i.category === category);
  }

  return NextResponse.json({ items: filtered });
}

export async function POST(request) {
  const session = await getSession();
  if (!session || session.role !== 'staff') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await request.json();
  const newItem = await addMenuItem(body);
  return NextResponse.json({ item: newItem }, { status: 201 });
}
