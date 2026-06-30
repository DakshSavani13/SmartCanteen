'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Mail, Lock, User, ChefHat, LogIn } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('student');
  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.name}!`);
      router.push(result.user.role === 'staff' ? '/staff' : '/menu');
    } else {
      toast.error(result.error || 'Login failed');
    }
  };

  const fillDemo = (type) => {
    if (type === 'student') {
      setEmail('aarav@college.edu');
      setPassword('password123');
      setRole('student');
    } else {
      setEmail('rajesh@canteen.edu');
      setPassword('admin123');
      setRole('staff');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div style={{ fontSize: '48px', marginBottom: 'var(--space-md)' }}>🍛</div>
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">Sign in to SmartCanteen</p>
        </div>

        {/* Role Toggle */}
        <div className="tabs" style={{ marginBottom: 'var(--space-lg)' }}>
          <button className={`tab ${role === 'student' ? 'active' : ''}`} onClick={() => { setRole('student'); setEmail(''); setPassword(''); }}>
            <User size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
            Student
          </button>
          <button className={`tab ${role === 'staff' ? 'active' : ''}`} onClick={() => { setRole('staff'); setEmail(''); setPassword(''); }}>
            <ChefHat size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
            Staff
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                className="input"
                placeholder={role === 'student' ? 'student@college.edu' : 'staff@canteen.edu'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                className="input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? (
              <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in...</>
            ) : (
              <><LogIn size={18} /> Sign In</>
            )}
          </button>
        </form>

        {/* Demo Accounts */}
        <div style={{ marginTop: 'var(--space-xl)', padding: 'var(--space-md)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <p style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-sm)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>
            Demo Accounts
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => fillDemo('student')}>
              Student Login
            </button>
            <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => fillDemo('staff')}>
              Staff Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
