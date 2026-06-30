'use client';
import { useCart } from '@/contexts/CartContext';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';

export default function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, itemCount, subtotal, tax, total } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <>
      <div className="cart-drawer-overlay" onClick={closeDrawer} />
      <div className="cart-drawer">
        <div className="cart-drawer-header">
          <h2 className="cart-drawer-title">
            <ShoppingBag size={20} style={{ marginRight: '8px', display: 'inline' }} />
            Your Cart ({itemCount})
          </h2>
          <button className="modal-close" onClick={closeDrawer}>
            <X size={18} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--space-2xl) 0' }}>
              <div className="empty-state-icon">🛒</div>
              <p className="empty-state-title">Your cart is empty</p>
              <p className="empty-state-text">Browse the menu and add some delicious items!</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.menuItemId} className="cart-item">
                <div className="cart-item-emoji">{item.emoji}</div>
                <div className="cart-item-details">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">{formatPrice(item.price * item.quantity)}</div>
                </div>
                <div className="cart-item-actions">
                  <div className="qty-selector">
                    <button className="qty-btn" onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}>
                      <Minus size={14} />
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button className="qty-btn" onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                  <button className="btn btn-icon btn-sm btn-ghost" onClick={() => removeItem(item.menuItemId)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="cart-summary-row">
                <span>GST (5%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="cart-summary-total">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
            <Link
              href="/cart"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 'var(--space-md)' }}
              onClick={closeDrawer}
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
