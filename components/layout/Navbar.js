'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UtensilsCrossed, ShoppingCart, Menu, X, User, LogOut, LayoutDashboard, UserCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useState, useEffect, useRef } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, isLoggedIn, isStaff, logout } = useAuth();
  const { itemCount, toggleDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);
  const prevCount = useRef(itemCount);

  // Cart badge bounce animation when items change
  useEffect(() => {
    if (itemCount > prevCount.current) {
      setCartBounce(true);
      const timer = setTimeout(() => setCartBounce(false), 500);
      return () => clearTimeout(timer);
    }
    prevCount.current = itemCount;
  }, [itemCount]);

  const isActive = (path) => pathname === path ? 'active' : '';

  const handleLogout = async () => {
    if (!confirm('Are you sure you want to logout?')) return;
    await logout();
    window.location.href = '/';
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="navbar-brand">
          <UtensilsCrossed size={24} />
          <span>SmartCanteen</span>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          <Link href="/menu" className={`navbar-link ${isActive('/menu')}`} onClick={() => setMobileOpen(false)}>
            Menu
          </Link>
          {isLoggedIn && !isStaff && (
            <Link href="/orders" className={`navbar-link ${isActive('/orders')}`} onClick={() => setMobileOpen(false)}>
              My Orders
            </Link>
          )}
          {isLoggedIn && !isStaff && (
            <Link href="/feedback" className={`navbar-link ${isActive('/feedback')}`} onClick={() => setMobileOpen(false)}>
              Feedback
            </Link>
          )}
          {isStaff && (
            <Link href="/staff" className={`navbar-link ${isActive('/staff')}`} onClick={() => setMobileOpen(false)}>
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isLoggedIn && !isStaff && (
            <button
              className="navbar-cart"
              onClick={toggleDrawer}
              aria-label="Open cart"
              style={cartBounce ? { animation: 'cartBounce 0.5s ease' } : {}}
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="navbar-cart-badge">{itemCount}</span>
              )}
            </button>
          )}

          {isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {!isStaff && (
                <Link href="/profile" className="navbar-user" title="My Profile">
                  <UserCircle size={16} />
                  <span className="hide-mobile">{user?.name?.split(' ')[0]}</span>
                </Link>
              )}
              {isStaff && (
                <div className="navbar-user">
                  <User size={16} />
                  <span className="hide-mobile">{user?.name?.split(' ')[0]}</span>
                </div>
              )}
              <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm">
              Login
            </Link>
          )}

          <button className="navbar-mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
