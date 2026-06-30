'use client';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, tax, total, itemCount } = useCart();
  const { isLoggedIn } = useAuth();
  const router = useRouter();

  const handleCheckout = () => {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    router.push('/payment');
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '800px' }}>
        <div className="page-header">
          <h1><ShoppingBag size={32} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '12px' }} />Your <span className="gradient-text">Cart</span></h1>
          <p>{itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart</p>
        </div>

        {items.length === 0 ? (
          <div className="empty-state animate-fadeInUp">
            <div className="empty-state-icon">🛒</div>
            <p className="empty-state-title">Your cart is empty</p>
            <p className="empty-state-text">Looks like you haven&apos;t added anything yet. Browse our menu!</p>
            <Link href="/menu" className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }}>
              <ArrowLeft size={16} /> Browse Menu
            </Link>
          </div>
        ) : (
          <div className="animate-fadeInUp">
            {/* Cart Items */}
            <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
              {items.map((item, idx) => (
                <div key={item.menuItemId}>
                  <div className="cart-item" style={{ padding: 'var(--space-lg)' }}>
                    <div className="cart-item-emoji" style={{ width: 56, height: 56, fontSize: 28 }}>{item.emoji}</div>
                    <div className="cart-item-details" style={{ flex: 1 }}>
                      <div className="cart-item-name" style={{ fontSize: 'var(--font-md)', fontWeight: 700 }}>{item.name}</div>
                      <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {formatPrice(item.price)} each
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                      <div className="qty-selector">
                        <button className="qty-btn" onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}>
                          <Minus size={14} />
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}>
                          <Plus size={14} />
                        </button>
                      </div>
                      <div style={{ minWidth: 70, textAlign: 'right', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {formatPrice(item.price * item.quantity)}
                      </div>
                      <button className="btn btn-icon btn-sm btn-danger" onClick={() => removeItem(item.menuItemId)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {idx < items.length - 1 && (
                    <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 var(--space-lg)' }} />
                  )}
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
              <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: 'var(--space-md)' }}>Order Summary</h3>
              <div className="cart-summary">
                <div className="cart-summary-row">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>GST (5%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Delivery</span>
                  <span style={{ color: 'var(--status-ready)' }}>Free</span>
                </div>
                <div className="cart-summary-total">
                  <span>Total</span>
                  <span style={{ color: 'var(--accent-primary)' }}>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'space-between' }}>
              <Link href="/menu" className="btn btn-secondary">
                <ArrowLeft size={16} /> Continue Browsing
              </Link>
              <button className="btn btn-primary btn-lg" onClick={handleCheckout}>
                {isLoggedIn ? 'Proceed to Payment' : 'Login to Checkout'} <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
