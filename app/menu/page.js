'use client';
import { useState, useEffect, useMemo } from 'react';
import { Search, X, Plus, Star, Clock, Leaf, Drumstick, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { formatPrice } from '@/lib/utils';

const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price-low', label: 'Price: Low → High' },
  { value: 'price-high', label: 'Price: High → Low' },
  { value: 'name', label: 'Name (A-Z)' },
];

const PRICE_RANGES = [
  { value: 'all', label: 'All Prices' },
  { value: 'under50', label: 'Under ₹50' },
  { value: '50-100', label: '₹50 — ₹100' },
  { value: 'over100', label: '₹100+' },
];

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [showFilters, setShowFilters] = useState(false);
  const { addItem } = useCart();
  const toast = useToast();

  const categories = ['All', 'Main Course', 'Snacks', 'Beverages', 'Desserts'];
  const categoryEmojis = { 'All': '🍽️', 'Main Course': '🍛', 'Snacks': '🥟', 'Beverages': '☕', 'Desserts': '🍰' };

  useEffect(() => {
    fetch('/api/menu')
      .then(r => r.json())
      .then(data => { setItems(data.items); setLoading(false); })
      .catch(() => { setLoading(false); toast.error('Failed to load menu. Please refresh.'); });
  }, []);

  const filteredItems = useMemo(() => {
    let result = items;

    // Category filter
    if (category !== 'All') {
      result = result.filter(i => i.category === category);
    }

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(i => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
    }

    // Price range filter
    if (priceRange === 'under50') {
      result = result.filter(i => i.price < 50);
    } else if (priceRange === '50-100') {
      result = result.filter(i => i.price >= 50 && i.price <= 100);
    } else if (priceRange === 'over100') {
      result = result.filter(i => i.price > 100);
    }

    // Sort
    const sorted = [...result];
    switch (sortBy) {
      case 'popular': sorted.sort((a, b) => (b.totalOrders || 0) - (a.totalOrders || 0)); break;
      case 'rating': sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case 'price-low': sorted.sort((a, b) => a.price - b.price); break;
      case 'price-high': sorted.sort((a, b) => b.price - a.price); break;
      case 'name': sorted.sort((a, b) => a.name.localeCompare(b.name)); break;
    }

    return sorted;
  }, [items, category, search, priceRange, sortBy]);

  const activeFilterCount = [priceRange !== 'all', sortBy !== 'popular'].filter(Boolean).length;

  const handleAdd = (item) => {
    if (!item.isAvailable) {
      toast.warning(`${item.name} is currently unavailable`);
      return;
    }
    addItem(item);
    toast.success(`${item.name} added to cart!`);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Our <span className="gradient-text">Menu</span></h1>
          <p>Fresh, delicious food prepared with love ❤️</p>
        </div>

        {/* Search Bar */}
        <div className="search-bar animate-fadeInUp" style={{ margin: '0 auto var(--space-lg)' }}>
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search for dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}>
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="category-filter animate-fadeInUp" style={{ animationDelay: '0.1s', justifyContent: 'center' }}>
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              <span>{categoryEmojis[cat]}</span>
              {cat}
            </button>
          ))}
        </div>

        {/* Advanced Filters Bar */}
        <div className="animate-fadeInUp" style={{ animationDelay: '0.15s', display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center', flexWrap: 'wrap', marginBottom: 'var(--space-lg)' }}>

          {/* Price Range */}
          <select
            className="input"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--font-xs)', borderRadius: 'var(--radius-full)' }}
          >
            {PRICE_RANGES.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            className="input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--font-xs)', borderRadius: 'var(--radius-full)' }}
          >
            {SORT_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          {activeFilterCount > 0 && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setPriceRange('all'); setSortBy('popular'); }}
              style={{ fontSize: 'var(--font-xs)' }}
            >
              <X size={12} /> Clear filters
            </button>
          )}
        </div>

        {/* Results count */}
        {!loading && (
          <p style={{ textAlign: 'center', fontSize: 'var(--font-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
          </p>
        )}

        {/* Menu Grid */}
        {loading ? (
          <div className="grid grid-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="skeleton" style={{ height: 320, borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <p className="empty-state-title">No items found</p>
            <p className="empty-state-text">Try adjusting your search or filters</p>
            <button className="btn btn-secondary btn-sm" style={{ marginTop: 'var(--space-md)' }}
              onClick={() => { setSearch(''); setCategory('All'); setPriceRange('all'); setSortBy('popular'); }}>
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-3">
            {filteredItems.map((item, idx) => (
              <div
                key={item.id}
                className="menu-card"
                style={{ animationDelay: `${idx * 0.05}s`, opacity: item.isAvailable ? 1 : 0.5 }}
              >
                <div className="menu-card-image">
                  <span style={{ position: 'relative', zIndex: 1 }}>{item.emoji}</span>
                  <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 2, display: 'flex', gap: '4px' }}>
                    <span className="badge badge-veg">
                      <Leaf size={10} /> Veg
                    </span>
                  </div>
                  {!item.isAvailable && (
                    <div style={{
                      position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 3,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 'var(--font-sm)', fontWeight: 700, color: '#f87171',
                    }}>
                      SOLD OUT
                    </div>
                  )}
                </div>
                <div className="menu-card-body">
                  <h3 className="menu-card-name">{item.name}</h3>
                  <p className="menu-card-desc">{item.description}</p>
                  <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>
                      <Star size={12} style={{ color: '#fbbf24' }} /> {item.rating}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}>
                      <Clock size={12} /> {item.prepTime} min
                    </span>
                  </div>
                  <div className="menu-card-footer">
                    <span className="menu-card-price">{formatPrice(item.price)}</span>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleAdd(item)}
                      disabled={!item.isAvailable}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
