'use client';
import { UtensilsCrossed, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UtensilsCrossed size={18} style={{ color: 'var(--accent-primary)' }} />
          <span className="footer-text" style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>SmartCanteen</span>
        </div>
        <p className="footer-text" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          Made with <Heart size={14} style={{ color: '#ef4444' }} /> for college canteens
        </p>
        <p className="footer-text">© 2026 SmartCanteen. All rights reserved.</p>
      </div>
    </footer>
  );
}
