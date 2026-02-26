import { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { registerUser } from '../lib/auth';

export default function RegistrationPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('Please enter your full name.'); return; }
    if (!email) { setError('Please enter your email.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Please enter a valid email address.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = registerUser(email, password, name.trim());
    setLoading(false);

    if (!result.success) {
      setError(result.error || 'Registration failed.');
      return;
    }
    navigate({ to: '/login' });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
      style={{
        background: 'linear-gradient(135deg, oklch(0.12 0.02 250) 0%, oklch(0.08 0.01 250) 100%)',
      }}
    >
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-20 h-20 rounded-full border-2 border-gold-400 overflow-hidden mb-4 shadow-gold">
          <img src="/assets/generated/kuber-logo.dim_512x512.png" alt="Kuber Panel" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-3xl font-black tracking-widest text-gold-400 font-display">KUBER PANEL</h1>
        <p className="text-navy-300 text-xs tracking-widest mt-1">Create Your Account</p>
      </div>

      {/* Registration Card */}
      <div className="w-full max-w-sm bg-navy-900 border border-gold-400/20 rounded-2xl p-8 shadow-2xl">
        <h2 className="text-xl font-bold text-gold-300 mb-6 text-center">New Registration</h2>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-navy-200 text-sm font-medium">Full Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Your full name"
              value={name}
              onChange={e => setName(e.target.value)}
              className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-400 focus:border-gold-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-navy-200 text-sm font-medium">Gmail ID / Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@gmail.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-400 focus:border-gold-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-navy-200 text-sm font-medium">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-400 focus:border-gold-400 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-gold-400 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-navy-200 text-sm font-medium">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-400 focus:border-gold-400"
            />
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-500/40 rounded-lg px-4 py-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold py-3 rounded-xl transition-all duration-200 shadow-gold mt-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-navy-900/40 border-t-navy-900 rounded-full animate-spin" />
                Registering...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <UserPlus size={16} />
                Create Account
              </span>
            )}
          </Button>
        </form>

        <div className="mt-5 text-center">
          <p className="text-navy-400 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-gold-400 hover:text-gold-300 font-medium transition-colors">
              Login here
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-4 bg-navy-900/60 border border-gold-400/10 rounded-xl px-6 py-4 max-w-sm w-full text-center">
        <p className="text-navy-300 text-xs leading-relaxed">
          After registration, you'll need an <span className="text-gold-400 font-semibold">Activation Code</span> from the Admin to access all features.
        </p>
      </div>
    </div>
  );
}
