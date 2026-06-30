'use client';
import { useState, useEffect } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { Plus, Edit3, Trash2, X, Save, Search } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

const CATEGORIES = ['Main Course', 'Snacks', 'Beverages', 'Desserts'];
const EMOJIS = ['🍛', '🍗', '🫓', '🍚', '🥚', '🥟', '🍔', '🫕', '🥔', '🌯', '🧀', '🥢', '☕', '🥭', '🍋', '🧋', '🥛', '🍩', '🍮', '🥨', '🍨'];

export default function MenuManagePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: 'Snacks', emoji: '🍛', isVeg: true, isAvailable: true, prepTime: 10 });
  const toast = useToast();

  const fetchItems = async () => {
    const res = await fetch('/api/menu');
    const data = await res.json();
    setItems(data.items);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: '', description: '', price: '', category: 'Snacks', emoji: '🍛', isVeg: true, isAvailable: true, prepTime: 10 });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ name: item.name, description: item.description, price: item.price, category: item.category, emoji: item.emoji, isVeg: item.isVeg, isAvailable: item.isAvailable, prepTime: item.prepTime });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.warning('Name and price are required'); return; }

    if (editItem) {
      await fetch(`/api/menu/${editItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: Number(form.price), prepTime: Number(form.prepTime) }),
      });
      toast.success(`${form.name} updated!`);
    } else {
      await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: Number(form.price), prepTime: Number(form.prepTime) }),
      });
      toast.success(`${form.name} added to menu!`);
    }

    setShowModal(false);
    fetchItems();
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}" from the menu?`)) return;
    await fetch(`/api/menu/${id}`, { method: 'DELETE' });
    toast.success(`${name} removed from menu`);
    fetchItems();
  };

  const toggleAvailability = async (item) => {
    await fetch(`/api/menu/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    toast.info(`${item.name} is now ${!item.isAvailable ? 'available' : 'unavailable'}`);
    fetchItems();
  };

  const filtered = items.filter(i => !search || i.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-xs)' }}>Menu Management</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{items.length} items in menu</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: 'var(--space-xl)' }}>
        <Search size={18} className="search-icon" />
        <input className="input" placeholder="Search menu items..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Items Table */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton" style={{ height: 64 }} />)}
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <span style={{ fontSize: 24 }}>{item.emoji}</span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{item.description.substring(0, 50)}...</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-info">{item.category}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{formatPrice(item.price)}</td>
                  <td>
                    <button
                      className={`switch ${item.isAvailable ? 'active' : ''}`}
                      onClick={() => toggleAvailability(item)}
                      title={item.isAvailable ? 'Available' : 'Unavailable'}
                    >
                      <div className="switch-thumb" />
                    </button>
                  </td>
                  <td>
                    <span style={{ color: '#fbbf24' }}>★ {item.rating}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                      <button className="btn btn-icon btn-sm btn-ghost" onClick={() => openEdit(item)} title="Edit">
                        <Edit3 size={14} />
                      </button>
                      <button className="btn btn-icon btn-sm btn-danger" onClick={() => handleDelete(item.id, item.name)} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <h2 className="modal-title">{editItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              {/* Emoji Picker */}
              <div className="input-group">
                <label className="input-label">Emoji</label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {EMOJIS.map(e => (
                    <button
                      key={e}
                      type="button"
                      style={{
                        width: 36, height: 36, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: 'var(--radius-sm)', border: form.emoji === e ? '2px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                        background: form.emoji === e ? 'var(--accent-gradient-soft)' : 'var(--bg-card)', cursor: 'pointer',
                      }}
                      onClick={() => setForm(p => ({ ...p, emoji: e }))}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Name</label>
                <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Item name" />
              </div>

              <div className="input-group">
                <label className="input-label">Description</label>
                <textarea className="input textarea" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief description" rows={2} />
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Price (₹)</label>
                  <input className="input" type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} placeholder="0" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Prep Time (min)</label>
                  <input className="input" type="number" value={form.prepTime} onChange={e => setForm(p => ({ ...p, prepTime: e.target.value }))} placeholder="10" />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Category</label>
                <select className="input select" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-xl)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer', fontSize: 'var(--font-sm)' }}>
                  <input type="checkbox" checked={form.isVeg} onChange={e => setForm(p => ({ ...p, isVeg: e.target.checked }))} />
                  Vegetarian
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer', fontSize: 'var(--font-sm)' }}>
                  <input type="checkbox" checked={form.isAvailable} onChange={e => setForm(p => ({ ...p, isAvailable: e.target.checked }))} />
                  Available
                </label>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSave}>
                  <Save size={16} /> {editItem ? 'Update' : 'Add Item'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
