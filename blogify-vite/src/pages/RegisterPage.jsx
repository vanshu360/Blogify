import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, BookOpen, ArrowRight } from 'lucide-react';

const SIDE_IMG = "https://images.pexels.com/photos/1441588/pexels-photo-1441588.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(username, email, password);
      navigate('/posts');
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') setError(detail);
      else if (Array.isArray(detail)) setError(detail.map(d => d.msg || JSON.stringify(d)).join(' '));
      else setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex" data-testid="register-page">
      {/* Left: Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mb-5 shadow-lg shadow-primary/25">
              <BookOpen className="h-6 w-6 text-primary-foreground" strokeWidth={2} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2" data-testid="register-title">
              Create your account
            </h1>
            <p className="text-muted-foreground">Start your writing journey on Blogify</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="register-form">
            {error && (
              <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm" data-testid="register-error">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" placeholder="johndoe" value={username} onChange={(e) => setUsername(e.target.value)} required className="h-12 rounded-xl" data-testid="register-username-input" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12 rounded-xl" data-testid="register-email-input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="6+ characters" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-12 rounded-xl" data-testid="register-password-input" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm</Label>
                <Input id="confirmPassword" type="password" placeholder="Re-enter" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="h-12 rounded-xl" data-testid="register-confirm-password-input" />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl text-base shadow-md shadow-primary/20 gap-2" disabled={loading} data-testid="register-submit-button">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Create Account <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-semibold" data-testid="login-link">Sign in</Link>
          </p>
        </div>
      </div>

      {/* Right: Image panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src={SIDE_IMG} alt="Writing aesthetic" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-bl from-primary/50 via-transparent to-black/40" />
        <div className="absolute inset-0 flex flex-col justify-end p-12">
          <div className="max-w-md">
            <blockquote className="text-white text-xl font-medium leading-relaxed mb-4 drop-shadow-lg" style={{ fontFamily: "'Playfair Display', serif" }}>
              "Every great story starts with a single word."
            </blockquote>
            <p className="text-white/70 text-sm">Your voice matters. Start writing today.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
