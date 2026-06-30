'use client';
import { useState, useEffect, useCallback } from 'react';
import { ShoppingBag, DollarSign, Clock, Star, TrendingUp, Users, RefreshCw, AlertCircle } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function StaffDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/reports');
      if (res.ok) {
        const d = await res.json();
        setData(d);
        setError(false);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Auto-refresh every 15 seconds
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <div>
        <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xl)' }}>Dashboard</h1>
        <div className="stats-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: 140 }} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xl)' }}>Dashboard</h1>
        <div className="empty-state">
          <div className="empty-state-icon" style={{ fontSize: '48px' }}><AlertCircle size={48} style={{ color: 'var(--status-cancelled)' }} /></div>
          <p className="empty-state-title">Failed to load dashboard</p>
          <p className="empty-state-text">Unable to connect to the server. Please check your MongoDB connection and try again.</p>
          <button className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }} onClick={() => { setLoading(true); setError(false); fetchData(); }}>
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    {
      icon: <ShoppingBag size={22} />,
      label: "Today's Orders",
      value: data.summary.todayOrders,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.12)',
    },
    {
      icon: <DollarSign size={22} />,
      label: "Today's Revenue",
      value: formatPrice(data.summary.todayRevenue),
      color: '#10b981',
      bg: 'rgba(16,185,129,0.12)',
    },
    {
      icon: <Clock size={22} />,
      label: 'Pending Orders',
      value: data.summary.pendingOrders,
      color: '#3b82f6',
      bg: 'rgba(59,130,246,0.12)',
    },
    {
      icon: <Star size={22} />,
      label: 'Avg Rating',
      value: `${data.summary.avgRating} ★`,
      color: '#fbbf24',
      bg: 'rgba(251,191,36,0.12)',
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xs)' }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--status-ready)', animation: 'pulse 2s infinite' }} />
            Welcome back! Auto-refreshing every 15s
          </p>
        </div>
        <button className="btn btn-secondary" onClick={handleRefresh}>
          <RefreshCw size={16} style={refreshing ? { animation: 'spin 1s linear infinite' } : {}} />
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card" style={{ animation: `fadeInUp 0.4s ease-out ${idx * 0.08}s both` }}>
            <div className="stat-card-icon" style={{ background: stat.bg, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-card-value">{stat.value}</div>
            <div className="stat-card-label">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue Summary */}
      <div className="grid grid-3" style={{ marginBottom: 'var(--space-xl)' }}>
        {[
          { label: 'This Week', value: formatPrice(data.summary.weekRevenue), icon: <TrendingUp size={16} /> },
          { label: 'This Month', value: formatPrice(data.summary.monthRevenue), icon: <DollarSign size={16} /> },
          { label: 'Total Orders', value: data.summary.totalOrders, icon: <Users size={16} /> },
        ].map((item, idx) => (
          <div key={idx} className="card" style={{ animation: `fadeInUp 0.4s ease-out ${(idx + 4) * 0.08}s both` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
              <span style={{ color: 'var(--text-muted)' }}>{item.icon}</span>
              <span style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>{item.label}</span>
            </div>
            <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 800 }}>{item.value}</div>
          </div>
        ))}
      </div>

      {/* Popular Items */}
      <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
        <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>🔥 Popular Items</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          {data.popularItems.slice(0, 5).map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', padding: 'var(--space-sm) 0' }}>
              <span style={{ fontSize: 'var(--font-lg)', fontWeight: 800, color: 'var(--text-muted)', width: 24 }}>{idx + 1}</span>
              <span style={{ fontSize: 24 }}>{item.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 'var(--font-sm)' }}>{item.name}</div>
                <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{item.count} orders</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--accent-primary)', fontSize: 'var(--font-sm)' }}>
                {formatPrice(item.revenue)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Feedback */}
      {data.recentFeedback && data.recentFeedback.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>💬 Recent Feedback</h3>
          {data.recentFeedback.map((fb, idx) => (
            <div key={idx} style={{ padding: 'var(--space-md) 0', borderBottom: idx < data.recentFeedback.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: 600, fontSize: 'var(--font-sm)' }}>{fb.userName}</span>
                <span style={{ color: '#fbbf24', fontSize: 'var(--font-sm)' }}>{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
              </div>
              {fb.comment && <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>{fb.comment}</p>}
              {fb.tags && fb.tags.length > 0 && (
                <div style={{ display: 'flex', gap: '4px', marginTop: '4px', flexWrap: 'wrap' }}>
                  {fb.tags.map((tag, i) => (
                    <span key={i} className="badge badge-accent" style={{ fontSize: '10px' }}>{tag}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
