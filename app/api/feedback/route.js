import { NextResponse } from 'next/server';
import { getFeedback, addFeedback } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const feedback = await getFeedback();
  return NextResponse.json({ feedback: feedback.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
}

export async function POST(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const body = await request.json();
  const { orderId, rating, comment, tags } = body;

  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Rating must be 1-5' }, { status: 400 });
  }

  const newFeedback = await addFeedback({
    userId: session.id,
    userName: session.name,
    orderId,
    rating,
    comment: comment || '',
    tags: tags || [],
  });

  return NextResponse.json({ feedback: newFeedback }, { status: 201 });
}
