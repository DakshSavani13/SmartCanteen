'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import { Star, Send, MessageSquare } from 'lucide-react';

const TAGS = ['Tasty', 'Fast Service', 'Good Portions', 'Great Value', 'Clean', 'Friendly Staff', 'Well Packed', 'Fresh'];

export default function FeedbackPage() {
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    fetch('/api/orders')
      .then(r => r.json())
      .then(data => {
        const completedOrders = data.orders.filter(o => o.status === 'collected' || o.status === 'ready');
        setOrders(completedOrders);
        if (completedOrders.length > 0) setSelectedOrder(completedOrders[0].id);
      });
  }, [isLoggedIn, router]);

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.warning('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder,
          rating,
          comment,
          tags: selectedTags,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        toast.success('Thank you for your feedback! 🙏');
      } else {
        toast.error('Failed to submit feedback');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="page">
        <div className="container" style={{ maxWidth: '500px', textAlign: 'center' }}>
          <div className="animate-scaleIn">
            <div style={{ fontSize: '80px', marginBottom: 'var(--space-lg)' }}>🙏</div>
            <h1 style={{ fontSize: 'var(--font-3xl)', fontWeight: 800, marginBottom: 'var(--space-sm)' }}>
              Thank You!
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)' }}>
              Your feedback helps us serve you better
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => router.push('/menu')}>
                Order Again
              </button>
              <button className="btn btn-secondary" onClick={() => { setSubmitted(false); setRating(0); setComment(''); setSelectedTags([]); }}>
                Submit Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '600px' }}>
        <div className="page-header">
          <h1><MessageSquare size={32} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '12px' }} />Your <span className="gradient-text">Feedback</span></h1>
          <p>Help us improve your canteen experience</p>
        </div>

        <form onSubmit={handleSubmit} className="animate-fadeInUp">
          {/* Order Selection */}
          {orders.length > 0 && (
            <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
              <div className="input-group">
                <label className="input-label">Select Order</label>
                <select className="input select" value={selectedOrder} onChange={(e) => setSelectedOrder(e.target.value)}>
                  {orders.map(o => (
                    <option key={o.id} value={o.id}>
                      Token #{o.tokenNumber} - {o.items.map(i => i.name).join(', ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Star Rating */}
          <div className="card" style={{ marginBottom: 'var(--space-lg)', textAlign: 'center' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-md)' }}>Rate Your Experience</h3>
            <div className="star-rating" style={{ justifyContent: 'center' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${star <= (hoveredStar || rating) ? 'active' : ''}`}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                  onClick={() => setRating(star)}
                >
                  <Star size={32} fill={star <= (hoveredStar || rating) ? '#fbbf24' : 'none'} />
                </button>
              ))}
            </div>
            <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginTop: 'var(--space-sm)' }}>
              {rating === 0 ? 'Tap a star to rate' : ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
            </p>
          </div>

          {/* Quick Tags */}
          <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-md)' }}>Quick Tags</h3>
            <div className="feedback-tags">
              {TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  className={`feedback-tag ${selectedTags.includes(tag) ? 'selected' : ''}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
            <div className="input-group">
              <label className="input-label">Additional Comments (Optional)</label>
              <textarea
                className="input textarea"
                placeholder="Tell us about your experience..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? (
              <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Submitting...</>
            ) : (
              <><Send size={18} /> Submit Feedback</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
