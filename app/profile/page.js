'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { User, Mail, ShoppingBag, DollarSign, Star, Award, TrendingUp, ArrowLeft } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function ProfilePage() {
  const { user, isLoggedIn, isStaff } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn || isStaff) { router.push('/login'); return; }
    fetch('/api/orders')
      .then(r => r.json())
      .then(data => { setOrders(data.orders || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [isLoggedIn, isStaff, router]);

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const completedOrders = orders.filter(o => o.status === 'collected');
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');

  // Calculate favorite items
  const itemCounts = {};
  orders.forEach(order => {
    order.items.forEach(item => {
      if (!itemCounts[item.name]) {
        itemCounts[item.name] = { name: item.name, emoji: item.emoji, count: 0, spent: 0 };
      }
      itemCounts[item.name].count += item.quantity;
      itemCounts[item.name].spent += item.price * item.quantity;
    });
  });
  const favorites = Object.values(itemCounts).sort((a, b) => b.count - a.count).slice(0, 5);

  // Average order value
  const avgOrderValue = orders.length > 0 ? totalSpent / orders.length : 0;

  if (loading) {
    return (
      <div className="page">
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="skeleton" style={{ height: 200, borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-xl)' }} />
          <div className="grid grid-2">
            {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '800px' }}>
        <button className="btn btn-ghost" onClick={() => router.back()} style={{ marginBottom: 'var(--space-lg)' }}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Profile Header */}
        <div className="card animate-fadeInUp" style={{ textAlign: 'center', padding: 'var(--space-2xl)', marginBottom: 'var(--space-xl)' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto var(--space-lg)', fontSize: '36px', fontWeight: 900, color: 'var(--text-inverse)',
          }}>
            {user?.name?.[0] || '?'}
          </div>
          <h1 style={{ fontSize: 'var(--font-2xl)', fontWeight: 800, marginBottom: '4px' }}>{user?.name}</h1>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: 'var(--font-sm)' }}>
            <Mail size={14} /> {user?.email}
          </p>
          <div className="badge badge-accent" style={{ marginTop: 'var(--space-md)' }}>
            <User size={12} /> Student
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid" style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="stat-card animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            <div className="stat-card-icon" style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>
              <ShoppingBag size={20} />
            </div>
            <div className="stat-card-value">{orders.length}</div>
            <div className="stat-card-label">Total Orders</div>
          </div>
          <div className="stat-card animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
            <div className="stat-card-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
              <DollarSign size={20} />
            </div>
            <div className="stat-card-value">{formatPrice(totalSpent)}</div>
            <div className="stat-card-label">Total Spent</div>
          </div>
          <div className="stat-card animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <div className="stat-card-icon" style={{ background: 'rgba(59,130,246,0.12)', color: '#3b82f6' }}>
              <TrendingUp size={20} />
            </div>
            <div className="stat-card-value">{formatPrice(avgOrderValue)}</div>
            <div className="stat-card-label">Avg Order</div>
          </div>
          <div className="stat-card animate-fadeInUp" style={{ animationDelay: '0.25s' }}>
            <div className="stat-card-icon" style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }}>
              <Award size={20} />
            </div>
            <div className="stat-card-value">{completedOrders.length}</div>
            <div className="stat-card-label">Completed</div>
          </div>
        </div>

        {/* Favorites */}
        <div className="card animate-fadeInUp" style={{ animationDelay: '0.3s', marginBottom: 'var(--space-xl)' }}>
          <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>
            ❤️ Your Favorites
          </h3>
          {favorites.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>No orders yet — your favorites will appear here!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              {favorites.map((item, idx) => (
                <div key={idx} style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--space-md)', padding: 'var(--space-sm) 0',
                  borderBottom: idx < favorites.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                }}>
                  <span style={{ fontSize: 'var(--font-lg)', fontWeight: 800, color: 'var(--text-muted)', width: 24, textAlign: 'center' }}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`}
                  </span>
                  <span style={{ fontSize: 24 }}>{item.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 'var(--font-sm)' }}>{item.name}</div>
                    <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>
                      Ordered {item.count} times • {formatPrice(item.spent)} spent
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="card animate-fadeInUp" style={{ animationDelay: '0.35s' }}>
          <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>
            📊 Order Summary
          </h3>
          <div style={{ display: 'flex', gap: 'var(--space-2xl)', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 'var(--font-3xl)', fontWeight: 900, color: 'var(--status-ready)' }}>{completedOrders.length}</div>
              <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>Completed</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-3xl)', fontWeight: 900, color: 'var(--status-preparing)' }}>
                {orders.filter(o => ['placed', 'preparing', 'ready'].includes(o.status)).length}
              </div>
              <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>Active</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-3xl)', fontWeight: 900, color: 'var(--status-cancelled)' }}>{cancelledOrders.length}</div>
              <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>Cancelled</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
