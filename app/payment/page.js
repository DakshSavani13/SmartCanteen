'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { CreditCard, Smartphone, Banknote, CheckCircle, Loader2, ArrowLeft, Printer, Clock } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function PaymentPage() {
  const [method, setMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [menuItems, setMenuItems] = useState([]);
  const { items, subtotal, tax, total, clearCart } = useCart();
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const receiptRef = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) router.push('/login');
    if (items.length === 0 && !success) router.push('/menu');
  }, [isLoggedIn, items, router, success]);

  // Fetch menu items for prep time calculation
  useEffect(() => {
    fetch('/api/menu')
      .then(r => r.json())
      .then(data => setMenuItems(data.items || []))
      .catch(() => {});
  }, []);

  // Calculate estimated prep time from menu item data
  const estimatedPrepTime = (() => {
    if (menuItems.length === 0) return null;
    let maxPrep = 0;
    items.forEach(cartItem => {
      const menuItem = menuItems.find(m => m.id === cartItem.menuItemId);
      if (menuItem && menuItem.prepTime > maxPrep) {
        maxPrep = menuItem.prepTime;
      }
    });
    return maxPrep || null;
  })();

  const handlePayment = async () => {
    setProcessing(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 90) { clearInterval(interval); return 90; }
        return p + Math.random() * 15;
      });
    }, 200);

    try {
      await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method, amount: total }),
      });

      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, subtotal, tax, total, paymentMethod: method }),
      });
      const orderResult = await orderRes.json();

      clearInterval(interval);
      setProgress(100);

      setTimeout(() => {
        setOrderData(orderResult.order);
        setSuccess(true);
        setProcessing(false);
        clearCart();
        toast.success('Order placed successfully! 🎉');
        createConfetti();
      }, 500);
    } catch (err) {
      clearInterval(interval);
      setProcessing(false);
      toast.error('Payment failed. Please try again.');
    }
  };

  const createConfetti = () => {
    const colors = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#8b5cf6', '#f97316'];
    for (let i = 0; i < 30; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = `${60 + Math.random() * 30}vh`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      piece.style.animationDuration = `${1 + Math.random() * 1}s`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2500);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    printWindow.document.write(`
      <html>
      <head><title>Order Token #${orderData.tokenNumber}</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; max-width: 350px; margin: 20px auto; color: #333; }
        h1 { text-align: center; margin: 0; font-size: 24px; }
        .token { text-align: center; font-size: 64px; font-weight: 900; color: #f59e0b; margin: 16px 0; }
        .divider { border-top: 1px dashed #ccc; margin: 12px 0; }
        .row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 14px; }
        .total { font-weight: 700; font-size: 16px; border-top: 2px solid #333; padding-top: 8px; margin-top: 8px; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #888; }
        .subtitle { text-align: center; color: #666; font-size: 13px; margin: 4px 0 16px; }
      </style>
      </head>
      <body>
        <h1>🍛 SmartCanteen</h1>
        <p class="subtitle">Order Receipt</p>
        <div class="divider"></div>
        <div class="token">#${orderData.tokenNumber}</div>
        <p class="subtitle">Show this token at the counter</p>
        <div class="divider"></div>
        ${orderData.items.map(item =>
          `<div class="row"><span>${item.emoji} ${item.name} × ${item.quantity}</span><span>₹${item.price * item.quantity}</span></div>`
        ).join('')}
        <div class="row total"><span>Total</span><span>₹${orderData.total}</span></div>
        <div class="divider"></div>
        <div class="row"><span>Payment</span><span style="text-transform:uppercase">${orderData.paymentMethod}</span></div>
        <div class="row"><span>Order ID</span><span>${orderData.id}</span></div>
        <div class="row"><span>Date</span><span>${new Date(orderData.createdAt).toLocaleString('en-IN')}</span></div>
        <p class="footer">Thank you for ordering! 🙏</p>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (success && orderData) {
    return (
      <div className="page">
        <div className="container" style={{ maxWidth: '600px', textAlign: 'center' }}>
          <div className="animate-scaleIn" style={{ marginBottom: 'var(--space-2xl)' }}>
            <div style={{ fontSize: '80px', marginBottom: 'var(--space-md)' }}>🎉</div>
            <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-sm)' }}>
              Order <span className="gradient-text">Confirmed!</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>Your order has been placed successfully</p>
          </div>

          <div className="token-display animate-fadeInUp" style={{ animationDelay: '0.2s', marginBottom: 'var(--space-xl)' }}>
            <p className="token-label">Your Token Number</p>
            <p className="token-number">#{orderData.tokenNumber}</p>
            <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>
              Show this token at the counter
            </p>
            {estimatedPrepTime && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: 'var(--space-md)', fontSize: 'var(--font-sm)', color: 'var(--status-preparing)' }}>
                <Clock size={16} />
                <span>Estimated ready in ~{estimatedPrepTime} min</span>
              </div>
            )}
          </div>

          <div className="card animate-fadeInUp" style={{ animationDelay: '0.3s', textAlign: 'left', marginBottom: 'var(--space-xl)' }} ref={receiptRef}>
            <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-md)' }}>Order Details</h3>
            {orderData.items.map(item => (
              <div key={item.menuItemId} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 'var(--font-sm)' }}>
                <span>{item.emoji} {item.name} × {item.quantity}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: 'var(--space-sm)', paddingTop: 'var(--space-sm)', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span>Total</span>
              <span style={{ color: 'var(--accent-primary)' }}>{formatPrice(orderData.total)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => router.push('/orders')}>
              Track Order
            </button>
            <button className="btn btn-secondary btn-lg" onClick={handlePrint}>
              <Printer size={18} /> Print Token
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => router.push('/menu')}>
              Order More
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '600px' }}>
        <button className="btn btn-ghost" onClick={() => router.push('/cart')} style={{ marginBottom: 'var(--space-lg)' }}>
          <ArrowLeft size={16} /> Back to Cart
        </button>

        <div className="page-header" style={{ textAlign: 'left' }}>
          <h1>Payment</h1>
          <p>Choose your payment method</p>
        </div>

        {/* Payment Methods */}
        <div className="payment-methods animate-fadeInUp">
          {[
            { id: 'upi', icon: <Smartphone size={24} />, label: 'UPI', desc: 'GPay, PhonePe' },
            { id: 'card', icon: <CreditCard size={24} />, label: 'Card', desc: 'Debit/Credit' },
            { id: 'cash', icon: <Banknote size={24} />, label: 'Cash', desc: 'Pay at counter' },
          ].map(m => (
            <div
              key={m.id}
              className={`payment-method ${method === m.id ? 'selected' : ''}`}
              onClick={() => setMethod(m.id)}
            >
              <div style={{ color: method === m.id ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>{m.icon}</div>
              <span className="payment-method-label">{m.label}</span>
              <span style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{m.desc}</span>
            </div>
          ))}
        </div>

        {/* Payment Form Area */}
        <div className="card animate-fadeInUp" style={{ animationDelay: '0.1s', marginBottom: 'var(--space-xl)' }}>
          {method === 'upi' && (
            <div style={{ textAlign: 'center', padding: 'var(--space-lg)' }}>
              <div style={{ width: 160, height: 160, background: 'white', borderRadius: 'var(--radius-md)', margin: '0 auto var(--space-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#333', padding: 16, textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: 48, marginBottom: 8 }}>📱</div>
                  <div style={{ fontWeight: 700 }}>Mock UPI QR</div>
                  <div style={{ fontSize: 10 }}>smartcanteen@upi</div>
                </div>
              </div>
              <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
                Scan QR code or pay to <strong>smartcanteen@upi</strong>
              </p>
            </div>
          )}
          {method === 'card' && (
            <div style={{ padding: 'var(--space-md)' }}>
              <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="input-label">Card Number</label>
                <input className="input" placeholder="4242 4242 4242 4242" maxLength={19} />
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Expiry</label>
                  <input className="input" placeholder="MM/YY" maxLength={5} />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">CVV</label>
                  <input className="input" placeholder="123" maxLength={3} type="password" />
                </div>
              </div>
            </div>
          )}
          {method === 'cash' && (
            <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
              <div style={{ fontSize: 48, marginBottom: 'var(--space-md)' }}>💵</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-sm)' }}>
                Pay <strong style={{ color: 'var(--accent-primary)' }}>{formatPrice(total)}</strong> at the counter when collecting your order.
              </p>
            </div>
          )}
        </div>

        {/* Order Total */}
        <div className="card animate-fadeInUp" style={{ animationDelay: '0.2s', marginBottom: 'var(--space-xl)' }}>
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
              <span style={{ color: 'var(--accent-primary)' }}>{formatPrice(total)}</span>
            </div>
          </div>
        </div>

        {/* Processing / Pay Button */}
        {processing ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
            <Loader2 size={48} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent-primary)', margin: '0 auto var(--space-md)' }} />
            <p style={{ fontWeight: 700, marginBottom: 'var(--space-md)' }}>Processing Payment...</p>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
            </div>
          </div>
        ) : (
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handlePayment}>
            <CheckCircle size={18} /> Pay {formatPrice(total)}
          </button>
        )}
      </div>
    </div>
  );
}
