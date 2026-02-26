import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Key, CheckCircle, MessageCircle, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession, submitActivationCode, getUserActivationStatus } from '../lib/auth';

export default function ActivationPage() {
  const navigate = useNavigate();
  const session = getAuthSession();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const activationStatus = session?.email ? getUserActivationStatus(session.email) : null;

  // Refresh status on mount
  useEffect(() => {
    if (activationStatus === 'pending_confirmation') {
      setSubmitted(true);
    }
  }, [activationStatus]);

  if (session?.isActivated || activationStatus === 'confirmed') {
    return (
      <div className="min-h-screen bg-navy-950">
        <BrandedHeader title="Activation" showBack />
        <div className="max-w-md mx-auto px-4 py-16 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-green-900/40 border border-green-500/30 flex items-center justify-center mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Account Already Active!</h2>
          <p className="text-navy-300 mb-8">Your account is activated. You have full access to all features.</p>
          <Button
            onClick={() => navigate({ to: '/dashboard' })}
            className="bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold px-8 py-3 rounded-xl"
          >
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (submitted || activationStatus === 'pending_confirmation') {
    return (
      <div className="min-h-screen bg-navy-950">
        <BrandedHeader title="Activation" showBack />
        <div className="max-w-md mx-auto px-4 py-16 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-yellow-900/40 border border-yellow-500/30 flex items-center justify-center mb-6">
            <Clock size={40} className="text-yellow-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Awaiting Admin Approval</h2>
          <p className="text-navy-300 mb-2">
            Your activation request has been submitted successfully.
          </p>
          <p className="text-navy-400 text-sm mb-6">
            Your code is under review. Once the Admin confirms your activation, you will have full access to all Kuber Panel features.
          </p>
          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-xl px-5 py-4 mb-8 w-full">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-yellow-300 text-sm text-left">
                Please wait for the Admin to confirm your activation. You can contact Admin on Telegram if you need faster assistance.
              </p>
            </div>
          </div>
          <a
            href="https://t.me/kuberpanelgroup"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-blue-900/40 border border-blue-500/30 text-blue-400 hover:text-blue-300 px-6 py-3 rounded-xl transition-colors text-sm font-medium w-full mb-3"
          >
            <MessageCircle size={18} />
            Contact Admin on Telegram
          </a>
          <button
            onClick={() => setSubmitted(false)}
            className="text-navy-400 hover:text-navy-300 text-sm underline transition-colors"
          >
            Re-submit with a different code
          </button>
        </div>
      </div>
    );
  }

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!code.trim()) {
      setError('Please enter your activation code.');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = submitActivationCode(code.trim(), session?.email || '');
    setLoading(false);
    if (!result.success) {
      setError(result.error || 'Activation failed.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Account Activation" showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Info Card */}
        <div className="bg-gradient-to-br from-gold-900/30 to-navy-900 border border-gold-400/30 rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gold-500/20 border border-gold-400/30 flex items-center justify-center">
              <Key size={20} className="text-gold-400" />
            </div>
            <div>
              <h2 className="text-white font-bold">Account Activation</h2>
              <p className="text-navy-400 text-xs">One-time activation code required</p>
            </div>
          </div>
          <p className="text-navy-300 text-sm">
            To access all Kuber Panel features, you need an activation code from the Admin. After submitting, your request will be reviewed and confirmed by the Admin.
          </p>
        </div>

        {/* Activation Form */}
        <div className="bg-navy-900 border border-gold-400/20 rounded-2xl p-6 shadow-xl mb-4">
          <form onSubmit={handleActivate} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-navy-200 text-sm">Activation Code</Label>
              <Input
                placeholder="e.g., KP-ABCD1234"
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400 text-center text-lg font-mono tracking-widest"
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
              className="w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold py-3 rounded-xl"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-navy-900/40 border-t-navy-900 rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : 'Submit Activation Code'}
            </Button>
          </form>
        </div>

        {/* Contact Admin */}
        <div className="bg-navy-900 border border-navy-700 rounded-2xl p-5 text-center">
          <p className="text-navy-400 text-sm mb-3">Don't have an activation code?</p>
          <a
            href="https://t.me/kuberpanelgroup"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-blue-900/40 border border-blue-500/30 text-blue-400 hover:text-blue-300 px-4 py-3 rounded-xl transition-colors text-sm font-medium"
          >
            <MessageCircle size={18} />
            Contact Admin on Telegram
          </a>
        </div>
      </main>
    </div>
  );
}
