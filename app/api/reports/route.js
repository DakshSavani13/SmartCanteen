import { NextResponse } from 'next/server';
import { getOrders, getMenu, getFeedback } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(request) {
  const session = await getSession();
  if (!session || session.role !== 'staff') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const fromParam = searchParams.get('from');
  const toParam = searchParams.get('to');

  const ordersData = await getOrders();
  const orders = ordersData.orders || [];
  const menuItems = await getMenu();
  const feedback = await getFeedback();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // Custom date range filter
  const rangeStart = fromParam ? new Date(fromParam) : null;
  const rangeEnd = toParam ? new Date(new Date(toParam).setHours(23, 59, 59, 999)) : null;
  const rangeOrders = orders.filter(o => {
    const d = new Date(o.createdAt);
    if (rangeStart && d < rangeStart) return false;
    if (rangeEnd && d > rangeEnd) return false;
    return true;
  });
  const rangeRevenue = rangeOrders.reduce((sum, o) => sum + o.total, 0);

  // Today's stats
  const todayOrders = orders.filter(o => new Date(o.createdAt) >= todayStart);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(o => ['placed', 'preparing'].includes(o.status)).length;

  // This week's revenue
  const weekOrders = orders.filter(o => new Date(o.createdAt) >= weekStart);
  const weekRevenue = weekOrders.reduce((sum, o) => sum + o.total, 0);

  // This month's revenue
  const monthOrders = orders.filter(o => new Date(o.createdAt) >= monthStart);
  const monthRevenue = monthOrders.reduce((sum, o) => sum + o.total, 0);

  // Popular items (use rangeOrders if date range set, otherwise all orders)
  const sourceOrders = rangeStart ? rangeOrders : orders;
  const itemCounts = {};
  sourceOrders.forEach(order => {
    order.items.forEach(item => {
      if (!itemCounts[item.name]) {
        itemCounts[item.name] = { name: item.name, emoji: item.emoji, count: 0, revenue: 0 };
      }
      itemCounts[item.name].count += item.quantity;
      itemCounts[item.name].revenue += item.price * item.quantity;
    });
  });
  const popularItems = Object.values(itemCounts).sort((a, b) => b.count - a.count).slice(0, 8);

  // Category breakdown
  const categoryRevenue = {};
  sourceOrders.forEach(order => {
    order.items.forEach(item => {
      const menuItem = menuItems.find(m => m.id === item.menuItemId);
      const cat = menuItem?.category || 'Other';
      categoryRevenue[cat] = (categoryRevenue[cat] || 0) + item.price * item.quantity;
    });
  });

  // Orders by hour (for today)
  const hourlyOrders = Array(24).fill(0);
  todayOrders.forEach(o => {
    const hour = new Date(o.createdAt).getHours();
    hourlyOrders[hour]++;
  });

  // Average rating
  const avgRating = feedback.length > 0
    ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : 0;

  // Average prep time (mock data for now)
  const avgPrepTime = 12;

  return NextResponse.json({
    summary: {
      todayOrders: todayOrders.length,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      totalOrders: orders.length,
      pendingOrders,
      avgPrepTime,
      avgRating: Number(avgRating),
      totalFeedback: feedback.length,
      rangeOrders: rangeOrders.length,
      rangeRevenue,
    },
    popularItems,
    categoryRevenue,
    hourlyOrders,
    recentFeedback: feedback.slice(0, 5),
  });
}
