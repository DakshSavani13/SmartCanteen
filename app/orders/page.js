'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import { Clock, Package, CheckCircle, ShoppingBag, RefreshCw, ChevronDown, ChevronUp, XCircle, RotateCcw } from 'lucide-react';
import { formatPrice, formatDateTime, getStatusColor, getStatusLabel, timeAgo } from '@/lib/utils';

function OrderTimeline({ status }) {
  const steps = ['placed', 'preparing', 'ready', 'collected'];
  const currentIdx = steps.indexOf(status);
  const progressPercent = status === 'cancelled' ? 0 : (currentIdx / (steps.length - 1)) * 100;

  const stepIcons = {
    placed: <ShoppingBag size={16} />,
    preparing: <Clock size={16} />,
    ready: <Package size={16} />,
    collected: <CheckCircle size={16} />,
  };

  const stepLabels = {
    placed: 'Placed',
    preparing: 'Preparing',
    ready: 'Ready',
    collected: 'Collected',
  };

  return (
    <div className="order-timeline">
      <div className="order-timeline-progress" style={{ width: `${progressPercent}%` }} />
      {steps.map((step, idx) => (
        <div key={step} className="timeline-step">
          <div className={`timeline-dot ${idx === currentIdx ? 'active' : idx < currentIdx ? 'completed' : ''}`}>
            {stepIcons[step]}
          </div>
          <span className={`timeline-label ${idx === currentIdx ? 'active' : idx < currentIdx ? 'completed' : ''}`}>
            {stepLabels[step]}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const { isLoggedIn } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();
  const router = useRouter();
  const prevOrdersRef = useRef({});
  const notifPermissionAsked = useRef(false);

  // Request notification permission
  useEffect(() => {
    if (!notifPermissionAsked.current && 'Notification' in window && Notification.permission === 'default') {
      notifPermissionAsked.current = true;
      Notification.requestPermission();
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        const newOrders = data.orders;

        // Check for status changes → browser notification
        newOrders.forEach(order => {
          const prev = prevOrdersRef.current[order.id];
          if (prev && prev !== order.status && order.status === 'ready') {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('🍛 Order Ready!', {
                body: `Your order #${order.tokenNumber} is ready for pickup!`,
                icon: '🍛',
              });
            }
            toast.success(`Order #${order.tokenNumber} is ready for pickup! 🎉`);
          }
          prevOrdersRef.current[order.id] = order.status;
        });

        setOrders(newOrders);
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [isLoggedIn, router]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const toggleExpand = (id) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCancel = async (orderId, tokenNumber) => {
    if (!confirm(`Cancel order #${tokenNumber}? This cannot be undone.`)) return;
    setCancellingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      if (res.ok) {
        toast.success(`Order #${tokenNumber} cancelled`);
        fetchOrders();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Cannot cancel order');
      }
    } catch {
      toast.error('Failed to cancel order');
    } finally {
      setCancellingId(null);
    }
  };

  const handleReorder = (order) => {
    order.items.forEach(item => {
      for (let i = 0; i < item.quantity; i++) {
        addItem({ id: item.menuItemId, name: item.name, emoji: item.emoji, price: item.price });
      }
    });
    toast.success('Items added to cart! 🛒');
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xs)' }}>
              My <span className="gradient-text">Orders</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>Track your order status in real-time</p>
          </div>
          <button className={`btn btn-secondary ${refreshing ? 'animate-spin' : ''}`} onClick={handleRefresh}>
            <RefreshCw size={16} />
          </button>
        </div>

        <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--status-ready)', animation: 'pulse 2s infinite' }} />
          Auto-refreshing every 10 seconds
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            {[1, 2, 3].map(i => (
              <div key={i} className="skeleton" style={{ height: 160, borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state animate-fadeInUp">
            <div className="empty-state-icon">📦</div>
            <p className="empty-state-title">No orders yet</p>
            <p className="empty-state-text">Place your first order from the menu!</p>
            <button className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }} onClick={() => router.push('/menu')}>
              Browse Menu
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            {orders.map((order, idx) => (
              <div
                key={order.id}
                className={`card ${['placed', 'preparing', 'ready'].includes(order.status) ? 'card-highlight' : ''}`}
                style={{ animation: `fadeInUp 0.4s ease-out ${idx * 0.05}s both` }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-md)' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: '4px' }}>
                      <span style={{ fontSize: 'var(--font-xl)', fontWeight: 800, color: 'var(--accent-primary)' }}>
                        #{order.tokenNumber}
                      </span>
                      <span className={`badge badge-${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <span style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>
                      {timeAgo(order.createdAt)} • {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                  <span style={{ fontSize: 'var(--font-lg)', fontWeight: 700, color: 'var(--accent-primary)' }}>
                    {formatPrice(order.total)}
                  </span>
                </div>

                {/* Timeline for active orders */}
                {['placed', 'preparing', 'ready'].includes(order.status) && (
                  <OrderTimeline status={order.status} />
                )}

                {/* Items preview */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'var(--space-sm)' }}>
                  {order.items.slice(0, 3).map((item, i) => (
                    <span key={i} style={{ fontSize: 'var(--font-xs)', color: 'var(--text-secondary)', background: 'var(--bg-glass)', padding: '4px 8px', borderRadius: 'var(--radius-sm)' }}>
                      {item.emoji} {item.name} × {item.quantity}
                    </span>
                  ))}
                  {order.items.length > 3 && (
                    <span style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>+{order.items.length - 3} more</span>
                  )}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-sm)', flexWrap: 'wrap' }}>
                  {order.status === 'placed' && (
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleCancel(order.id, order.tokenNumber)}
                      disabled={cancellingId === order.id}
                    >
                      <XCircle size={14} />
                      {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}
                  {(order.status === 'collected' || order.status === 'cancelled') && (
                    <button className="btn btn-sm btn-secondary" onClick={() => handleReorder(order)}>
                      <RotateCcw size={14} /> Reorder
                    </button>
                  )}
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => toggleExpand(order.id)}
                  >
                    {expanded[order.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    {expanded[order.id] ? 'Hide Details' : 'View Details'}
                  </button>
                </div>

                {expanded[order.id] && (
                  <div style={{ marginTop: 'var(--space-md)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--border-subtle)', animation: 'fadeIn 0.2s ease' }}>
                    {order.items.map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 'var(--font-sm)' }}>
                        <span>{item.emoji} {item.name} × {item.quantity}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                    <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '8px', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-sm)' }}>
                      <span>Payment: <strong style={{ textTransform: 'uppercase' }}>{order.paymentMethod}</strong></span>
                      <span>Order ID: <strong>{order.id}</strong></span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
