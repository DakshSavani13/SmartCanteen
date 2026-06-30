import { NextResponse } from 'next/server';

export async function POST(request) {
  const { method, amount } = await request.json();

  // Simulate payment processing delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Mock: always succeed for valid amounts
  if (!amount || amount <= 0) {
    return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    transactionId: `TXN${Date.now()}`,
    method,
    amount,
    timestamp: new Date().toISOString(),
  });
}
