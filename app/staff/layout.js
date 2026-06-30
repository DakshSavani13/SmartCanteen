'use client';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, ClipboardList, BookOpen, BarChart3, Menu, X } from 'lucide-react';

export default function StaffLayout({ children }) {
  const { user, isStaff, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isStaff) {
      router.push('/login');
    }
  }, [loading, isStaff, router]);

  if (loading) {
    return (
      <div className="spinner-center" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  if (!isStaff) return null;

  const links = [
    { href: '/staff', icon: <LayoutDashboard size={18} />, label: 'Dashboard', exact: true },
    { href: '/staff/orders', icon: <ClipboardList size={18} />, label: 'Order Management' },
    { href: '/staff/menu-manage', icon: <BookOpen size={18} />, label: 'Menu Management' },
    { href: '/staff/reports', icon: <BarChart3 size={18} />, label: 'Reports & Analytics' },
  ];

  const isActive = (href, exact) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="staff-layout">
      {/* Mobile sidebar toggle */}
      <button
        className="btn btn-secondary btn-icon"
        style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 200, display: 'none' }}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        id="sidebar-toggle"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <style>{`
        @media (max-width: 768px) {
          #sidebar-toggle { display: flex !important; }
        }
      `}</style>

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <p className="sidebar-section">Management</p>
        <nav className="sidebar-nav">
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidebar-link ${isActive(link.href, link.exact) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="sidebar-section" style={{ marginTop: 'var(--space-2xl)' }}>Account</p>
        <div style={{ padding: '0 var(--space-md)', fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name}</p>
          <p style={{ fontSize: 'var(--font-xs)' }}>{user?.email}</p>
          <span className="badge badge-accent" style={{ marginTop: 'var(--space-sm)' }}>Staff</span>
        </div>
      </aside>

      <div className="staff-content">
        {children}
      </div>
    </div>
  );
}
