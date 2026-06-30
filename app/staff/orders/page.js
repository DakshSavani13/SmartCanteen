'use client';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { RefreshCw, ChefHat, Package, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp, CheckSquare, Square } from 'lucide-react';
import { formatPrice, getStatusColor, getStatusLabel, timeAgo } from '@/lib/utils';

export default function StaffOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');
  const [expanded, setExpanded] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(new Set());
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const toast = useToast();

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders);
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Order status updated to ${getStatusLabel(newStatus)}`);
        fetchOrders();
      }
    } catch {
      toast.error('Failed to update order status');
    }
  };

  const handleBulkUpdate = async (newStatus) => {
    if (selected.size === 0) { toast.warning('No orders selected'); return; }
    setBulkUpdating(true);
    try {
      const res = await fetch('/api/orders/bulk', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderIds: Array.from(selected), status: newStatus }),
      });
      if (res.ok) {
        toast.success(`${selected.size} orders updated to ${getStatusLabel(newStatus)}`);
        setSelected(new Set());
        fetchOrders();
      }
    } catch {
      toast.error('Bulk update failed');
    } finally {
      setBulkUpdating(false);
    }
  };

  const toggleSelect = (orderId) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  const selectAll = () => {
    if (selected.size === filteredOrders.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filteredOrders.map(o => o.id)));
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filter === 'active') return ['placed', 'preparing', 'ready'].includes(o.status);
    if (filter === 'completed') return o.status === 'collected';
    if (filter === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  const activeCount = orders.filter(o => ['placed', 'preparing', 'ready'].includes(o.status)).length;

  const getNextStatus = (status) => {
    const flow = { placed: 'preparing', preparing: 'ready', ready: 'collected' };
    return flow[status] || null;
  };

  const statusActions = {
    placed: { label: 'Start Preparing', icon: <ChefHat size={14} />, className: 'btn-primary' },
    preparing: { label: 'Mark Ready', icon: <Package size={14} />, className: 'btn-success' },
    ready: { label: 'Mark Collected', icon: <CheckCircle size={14} />, className: 'btn-success' },
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xs)' }}>
            Order Management
          </h1>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--status-ready)', animation: 'pulse 2s infinite' }} />
            {activeCount} active orders • Auto-refreshing
          </p>
        </div>
        <button className="btn btn-secondary" onClick={() => { setRefreshing(true); fetchOrders(); }}>
          <RefreshCw size={16} style={refreshing ? { animation: 'spin 1s linear infinite' } : {}} /> Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="tabs" style={{ maxWidth: 500 }}>
        {[
          { id: 'active', label: `Active (${activeCount})` },
          { id: 'all', label: 'All' },
          { id: 'completed', label: 'Completed' },
          { id: 'cancelled', label: 'Cancelled' },
        ].map(tab => (
          <button key={tab.id} className={`tab ${filter === tab.id ? 'active' : ''}`} onClick={() => { setFilter(tab.id); setSelected(new Set()); }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bulk Actions */}
      {filteredOrders.length > 0 && (
        <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center', marginBottom: 'var(--space-md)', flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm" onClick={selectAll}>
            {selected.size === filteredOrders.length ? <CheckSquare size={14} /> : <Square size={14} />}
            {selected.size === filteredOrders.length ? 'Deselect All' : 'Select All'}
          </button>
          {selected.size > 0 && (
            <>
              <span style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{selected.size} selected</span>
              <button className="btn btn-sm btn-primary" onClick={() => handleBulkUpdate('preparing')} disabled={bulkUpdating}>
                <ChefHat size={14} /> Preparing
              </button>
              <button className="btn btn-sm btn-success" onClick={() => handleBulkUpdate('ready')} disabled={bulkUpdating}>
                <Package size={14} /> Ready
              </button>
              <button className="btn btn-sm btn-success" onClick={() => handleBulkUpdate('collected')} disabled={bulkUpdating}>
                <CheckCircle size={14} /> Collected
              </button>
              <button className="btn btn-sm btn-danger" onClick={() => handleBulkUpdate('cancelled')} disabled={bulkUpdating}>
                <XCircle size={14} /> Cancel
              </button>
            </>
          )}
        </div>
      )}

      {/* Order Queue */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: 100 }} />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p className="empty-state-title">No orders found</p>
          <p className="empty-state-text">
            {filter === 'active' ? 'No active orders at the moment' : 'No orders match this filter'}
          </p>
        </div>
      ) : (
        <div className="order-queue">
          {filteredOrders.map((order, idx) => (
            <div key={order.id} className="order-queue-item" style={{ animation: `fadeInUp 0.3s ease-out ${idx * 0.04}s both`, background: selected.has(order.id) ? 'var(--bg-card-hover)' : undefined }}>
              <button
                className="btn btn-ghost btn-icon btn-sm"
                onClick={() => toggleSelect(order.id)}
                style={{ marginRight: 'var(--space-sm)', flexShrink: 0 }}
              >
                {selected.has(order.id) ? <CheckSquare size={18} style={{ color: 'var(--accent-primary)' }} /> : <Square size={18} />}
              </button>
              <div className="order-queue-token">#{order.tokenNumber}</div>
              <div className="order-queue-details" style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 700 }}>{order.userName}</span>
                  <span className={`badge badge-${getStatusColor(order.status)}`}>{getStatusLabel(order.status)}</span>
                </div>
                <div className="order-queue-items">
                  {order.items.map(i => `${i.emoji} ${i.name} ×${i.quantity}`).join(' • ')}
                </div>
                <div className="order-queue-time" style={{ marginTop: '4px' }}>
                  <Clock size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                  {timeAgo(order.createdAt)} • {formatPrice(order.total)}
                </div>
              </div>

              <div className="order-queue-actions">
                {getNextStatus(order.status) && (
                  <button
                    className={`btn btn-sm ${statusActions[order.status]?.className}`}
                    onClick={() => updateStatus(order.id, getNextStatus(order.status))}
                  >
                    {statusActions[order.status]?.icon}
                    {statusActions[order.status]?.label}
                  </button>
                )}
                {order.status === 'placed' && (
                  <button className="btn btn-sm btn-danger" onClick={() => updateStatus(order.id, 'cancelled')}>
                    <XCircle size={14} /> Cancel
                  </button>
                )}
                <button className="btn btn-sm btn-ghost" onClick={() => setExpanded(p => ({ ...p, [order.id]: !p[order.id] }))}>
                  {expanded[order.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
