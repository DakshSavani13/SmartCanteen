'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, UtensilsCrossed, Zap, ShieldCheck, RotateCcw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { formatPrice } from '@/lib/utils';

export default function HomePage() {
  const { isLoggedIn, isStaff } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    if (isLoggedIn && !isStaff) {
      fetch('/api/orders')
        .then(r => r.json())
        .then(data => {
          const completed = (data.orders || []).filter(o => o.status === 'collected');
          if (completed.length > 0) setLastOrder(completed[0]);
        })
        .catch(() => {});
    }
  }, [isLoggedIn, isStaff]);

  const handleReorder = () => {
    if (!lastOrder) return;
    lastOrder.items.forEach(item => {
      for (let i = 0; i < item.quantity; i++) {
        addItem({ id: item.menuItemId, name: item.name, emoji: item.emoji, price: item.price });
      }
    });
    toast.success('Items added to cart! 🛒');
  };

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      {/* Hero Section */}
      <section className="hero">
        {/* Floating food emojis */}
        <span className="hero-floating" style={{ top: '15%', left: '8%', animationDelay: '0s', fontSize: '48px' }}>🍛</span>
        <span className="hero-floating" style={{ top: '25%', right: '10%', animationDelay: '1s', fontSize: '36px' }}>☕</span>
        <span className="hero-floating" style={{ bottom: '30%', left: '12%', animationDelay: '2s', fontSize: '42px' }}>🥟</span>
        <span className="hero-floating" style={{ top: '60%', right: '8%', animationDelay: '0.5s', fontSize: '38px' }}>🍨</span>
        <span className="hero-floating" style={{ top: '10%', right: '30%', animationDelay: '1.5s', fontSize: '32px' }}>🍋</span>
        <span className="hero-floating" style={{ bottom: '20%', right: '25%', animationDelay: '2.5s', fontSize: '34px' }}>🫓</span>

        <div className="hero-content">
          <div className="animate-fadeInUp">
            <span className="badge badge-accent" style={{ marginBottom: 'var(--space-lg)', fontSize: 'var(--font-sm)', padding: '6px 16px' }}>
              <Zap size={14} /> Skip the Queue
            </span>
          </div>

          <h1 className="hero-title animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            Delicious Food,{' '}
            <span className="gradient-text">Zero Wait Time</span>
          </h1>

          <p className="hero-subtitle animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            Order from your college canteen online. Browse the menu, pay instantly, 
            get your token, and pick up when ready. No more standing in long queues!
          </p>

          <div className="hero-actions animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
            <Link href="/menu" className="btn btn-primary btn-lg">
              Browse Menu <ArrowRight size={18} />
            </Link>
            {!isLoggedIn && (
              <Link href="/login" className="btn btn-secondary btn-lg">
                Login to Order
              </Link>
            )}
            {isLoggedIn && !isStaff && (
              <Link href="/orders" className="btn btn-secondary btn-lg">
                My Orders
              </Link>
            )}
          </div>

          <div className="hero-stats animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
            <div className="hero-stat">
              <div className="hero-stat-value">22+</div>
              <div className="hero-stat-label">Menu Items</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">~12</div>
              <div className="hero-stat-label">Min Avg. Prep</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">4.5★</div>
              <div className="hero-stat-label">Avg Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Reorder Section (for logged-in students) */}
      {lastOrder && (
        <section className="container" style={{ paddingBottom: 'var(--space-xl)' }}>
          <div className="card animate-fadeInUp" style={{ background: 'var(--accent-gradient-soft)', border: '1px solid var(--border-accent)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
              <div>
                <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: '4px' }}>
                  🔄 Quick Reorder
                </h3>
                <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
                  Your last order: {lastOrder.items.map(i => `${i.emoji} ${i.name}`).join(', ')}
                  <span style={{ marginLeft: '8px', fontWeight: 600, color: 'var(--accent-primary)' }}>{formatPrice(lastOrder.total)}</span>
                </p>
              </div>
              <button className="btn btn-primary" onClick={handleReorder}>
                <RotateCcw size={16} /> Reorder
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="container" style={{ paddingBottom: 'var(--space-3xl)' }}>
        <div className="page-header">
          <h2 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800 }}>
            How It <span className="gradient-text">Works</span>
          </h2>
          <p>Order in 3 simple steps</p>
        </div>

        <div className="grid grid-3">
          {[
            {
              icon: <UtensilsCrossed size={28} />,
              title: 'Browse & Order',
              desc: 'Explore the menu, add items to cart, and place your order online.',
              color: '#f59e0b',
              delay: '0.1s',
            },
            {
              icon: <ShieldCheck size={28} />,
              title: 'Pay & Get Token',
              desc: 'Pay via UPI, card, or cash. Receive a unique token number instantly.',
              color: '#10b981',
              delay: '0.2s',
            },
            {
              icon: <Clock size={28} />,
              title: 'Track & Collect',
              desc: 'Track your order status in real-time. Pick up when it\'s ready!',
              color: '#3b82f6',
              delay: '0.3s',
            },
          ].map((feature, idx) => (
            <div key={idx} className="card animate-fadeInUp" style={{ animationDelay: feature.delay, textAlign: 'center', padding: 'var(--space-2xl)' }}>
              <div
                style={{
                  width: 64, height: 64, borderRadius: 'var(--radius-lg)',
                  background: `${feature.color}15`, color: feature.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto var(--space-lg)',
                }}
              >
                {feature.icon}
              </div>
              <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>
                {feature.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-sm)', lineHeight: 1.7 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
