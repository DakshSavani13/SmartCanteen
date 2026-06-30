'use client';
import { useState, useEffect } from 'react';
import { Download, TrendingUp, BarChart3, PieChart, Calendar, RefreshCw, AlertCircle } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';

function BarChart({ data, title }) {
  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      <div className="bar-chart">
        {data.map((item, idx) => (
          <div key={idx} className="bar-chart-item">
            <div className="bar-chart-value">{item.count}</div>
            <div
              className="bar-chart-bar"
              style={{ height: `${(item.count / maxCount) * 100}%`, animationDelay: `${idx * 0.1}s` }}
            />
            <div className="bar-chart-label" title={item.name}>{item.emoji || ''} {item.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ data, title }) {
  const colors = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#f97316'];
  const entries = Object.entries(data);
  const totalValue = entries.reduce((sum, [, v]) => sum + v, 0) || 1;
  let cumulative = 0;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="chart-container" style={{ textAlign: 'center' }}>
      <h3 className="chart-title">{title}</h3>
      <div className="donut-chart">
        <svg width="180" height="180" viewBox="0 0 180 180">
          {entries.map(([category, value], idx) => {
            const percent = value / totalValue;
            const offset = cumulative * circumference;
            cumulative += percent;
            return (
              <circle
                key={category}
                cx="90" cy="90" r={radius}
                fill="none"
                stroke={colors[idx % colors.length]}
                strokeWidth="20"
                strokeDasharray={`${percent * circumference} ${circumference}`}
                strokeDashoffset={-offset}
                style={{ transition: 'stroke-dasharray 1s ease' }}
              />
            );
          })}
        </svg>
        <div className="donut-center">
          <div className="donut-center-value">{formatPrice(totalValue)}</div>
          <div className="donut-center-label">Total</div>
        </div>
      </div>
      <div className="chart-legend">
        {entries.map(([category, value], idx) => (
          <div key={category} className="chart-legend-item">
            <div className="chart-legend-dot" style={{ background: colors[idx % colors.length] }} />
            <span>{category}: {formatPrice(value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HourlyChart({ data, title }) {
  const maxVal = Math.max(...data, 1);
  const hours = data.slice(8, 21);

  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      <div className="bar-chart" style={{ height: 160 }}>
        {hours.map((count, idx) => (
          <div key={idx} className="bar-chart-item">
            {count > 0 && <div className="bar-chart-value">{count}</div>}
            <div
              className="bar-chart-bar"
              style={{
                height: `${(count / maxVal) * 100}%`,
                minHeight: count > 0 ? '4px' : '0',
                background: count > 0 ? 'var(--accent-gradient)' : 'var(--border-subtle)',
              }}
            />
            <div className="bar-chart-label">{(idx + 8) % 12 || 12}{idx + 8 < 12 ? 'am' : 'pm'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const toast = useToast();

  const fetchData = (from, to) => {
    setLoading(true);
    setError(false);
    let url = '/api/reports';
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (params.toString()) url += `?${params.toString()}`;

    fetch(url)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => { setLoading(false); setError(true); toast.error('Failed to load reports'); });
  };

  useEffect(() => { fetchData(); }, []);

  const handleDateFilter = () => {
    fetchData(dateFrom, dateTo);
  };

  const clearDateFilter = () => {
    setDateFrom('');
    setDateTo('');
    fetchData();
  };

  const handleExport = () => {
    if (!data) return;
    const csv = [
      'Metric,Value',
      `Total Orders,${data.summary.totalOrders}`,
      `Today Orders,${data.summary.todayOrders}`,
      `Today Revenue,${data.summary.todayRevenue}`,
      `Week Revenue,${data.summary.weekRevenue}`,
      `Month Revenue,${data.summary.monthRevenue}`,
      `Avg Rating,${data.summary.avgRating}`,
      ...(dateFrom || dateTo ? [`Date Range Orders,${data.summary.rangeOrders}`, `Date Range Revenue,${data.summary.rangeRevenue}`] : []),
      '',
      'Popular Item,Orders,Revenue',
      ...data.popularItems.map(i => `${i.name},${i.count},${i.revenue}`),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `canteen-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div>
        <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xl)' }}>Reports & Analytics</h1>
        <div className="grid grid-2">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 300 }} />)}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xl)' }}>Reports & Analytics</h1>
        <div className="empty-state">
          <div className="empty-state-icon"><AlertCircle size={48} style={{ color: 'var(--status-cancelled)' }} /></div>
          <p className="empty-state-title">Failed to load reports</p>
          <p className="empty-state-text">Check your connection and try again.</p>
          <button className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }} onClick={() => fetchData()}>
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xs)' }}>
            Reports & Analytics
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Insights into your canteen performance</p>
        </div>
        <button className="btn btn-secondary" onClick={handleExport}>
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Date Range Filter */}
      <div className="card" style={{ marginBottom: 'var(--space-xl)', padding: 'var(--space-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
          <Calendar size={18} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontWeight: 600, fontSize: 'var(--font-sm)' }}>Date Range:</span>
          <input
            type="date"
            className="input"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--font-sm)' }}
          />
          <span style={{ color: 'var(--text-muted)' }}>to</span>
          <input
            type="date"
            className="input"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--font-sm)' }}
          />
          <button className="btn btn-primary btn-sm" onClick={handleDateFilter}>
            Apply
          </button>
          {(dateFrom || dateTo) && (
            <button className="btn btn-ghost btn-sm" onClick={clearDateFilter}>
              Clear
            </button>
          )}
        </div>
        {(dateFrom || dateTo) && data.summary.rangeOrders !== undefined && (
          <div style={{ marginTop: 'var(--space-md)', padding: 'var(--space-md)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', display: 'flex', gap: 'var(--space-2xl)' }}>
            <div>
              <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 800, color: 'var(--accent-primary)' }}>{data.summary.rangeOrders}</div>
              <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>Orders in Range</div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 800, color: 'var(--status-ready)' }}>{formatPrice(data.summary.rangeRevenue)}</div>
              <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>Revenue in Range</div>
            </div>
          </div>
        )}
      </div>

      {/* Revenue Summary Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 'var(--space-xl)' }}>
        <div className="stat-card" style={{ animation: 'fadeInUp 0.4s ease-out 0s both' }}>
          <div className="stat-card-icon" style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>
            <TrendingUp size={22} />
          </div>
          <div className="stat-card-value" style={{ fontSize: 'var(--font-2xl)' }}>{formatPrice(data.summary.todayRevenue)}</div>
          <div className="stat-card-label">Today&apos;s Revenue</div>
        </div>
        <div className="stat-card" style={{ animation: 'fadeInUp 0.4s ease-out 0.08s both' }}>
          <div className="stat-card-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
            <BarChart3 size={22} />
          </div>
          <div className="stat-card-value" style={{ fontSize: 'var(--font-2xl)' }}>{formatPrice(data.summary.weekRevenue)}</div>
          <div className="stat-card-label">This Week</div>
        </div>
        <div className="stat-card" style={{ animation: 'fadeInUp 0.4s ease-out 0.16s both' }}>
          <div className="stat-card-icon" style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }}>
            <PieChart size={22} />
          </div>
          <div className="stat-card-value" style={{ fontSize: 'var(--font-2xl)' }}>{formatPrice(data.summary.monthRevenue)}</div>
          <div className="stat-card-label">This Month</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-2" style={{ marginBottom: 'var(--space-xl)' }}>
        <BarChart
          data={data.popularItems.slice(0, 6)}
          title="🔥 Most Popular Items"
        />
        <DonutChart
          data={data.categoryRevenue}
          title="📊 Revenue by Category"
        />
      </div>

      <HourlyChart
        data={data.hourlyOrders}
        title="📈 Orders by Hour (Today)"
      />

      {/* Feedback Summary */}
      <div className="card" style={{ marginTop: 'var(--space-xl)' }}>
        <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>
          ⭐ Feedback Overview
        </h3>
        <div style={{ display: 'flex', gap: 'var(--space-2xl)', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 'var(--font-4xl)', fontWeight: 900, color: '#fbbf24' }}>{data.summary.avgRating}</div>
            <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>Average Rating</div>
          </div>
          <div>
            <div style={{ fontSize: 'var(--font-4xl)', fontWeight: 900 }}>{data.summary.totalFeedback}</div>
            <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>Total Reviews</div>
          </div>
          <div>
            <div style={{ fontSize: 'var(--font-4xl)', fontWeight: 900, color: 'var(--accent-primary)' }}>{data.summary.avgPrepTime}m</div>
            <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>Avg Prep Time</div>
          </div>
        </div>
      </div>
    </div>
  );
}
