import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Building2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession, saveBankAccount, generateId } from '../lib/auth';

export default function AddBankAccountPage() {
  const navigate = useNavigate();
  const session = getAuthSession();
  const [form, setForm] = useState({
    holderName: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    internetBankingId: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.holderName || !form.bankName || !form.accountNumber || !form.ifscCode || !form.internetBankingId) {
      setError('All fields are required.');
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.toUpperCase())) {
      setError('Please enter a valid IFSC code (e.g., SBIN0001234).');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    saveBankAccount({
      id: generateId(),
      userEmail: session?.email || '',
      holderName: form.holderName,
      bankName: form.bankName,
      accountNumber: form.accountNumber,
      ifscCode: form.ifscCode.toUpperCase(),
      internetBankingId: form.internetBankingId,
      verified: false,
      status: 'pending',
      createdAt: Date.now(),
    });
    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-navy-950">
        <BrandedHeader title="Add Bank Account" showBack />
        <div className="max-w-md mx-auto px-4 py-16 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-green-900/40 border border-green-500/30 flex items-center justify-center mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Bank Account Submitted!</h2>
          <p className="text-navy-300 mb-2">Your bank account has been submitted for verification.</p>
          <p className="text-navy-400 text-sm mb-8">Admin will review and approve your account shortly.</p>
          <Button
            onClick={() => navigate({ to: '/dashboard' })}
            className="bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold px-8 py-3 rounded-xl"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Add Bank Account" showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        <div className="bg-navy-900 border border-gold-400/20 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-900/60 border border-blue-500/30 flex items-center justify-center">
              <Building2 size={20} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-white font-bold text-lg">Add Bank Account</h2>
              <p className="text-navy-400 text-xs">Pending admin verification</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-navy-200 text-sm">Account Holder Name</Label>
              <Input
                placeholder="Full name as per bank records"
                value={form.holderName}
                onChange={e => handleChange('holderName', e.target.value)}
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-navy-200 text-sm">Bank Name</Label>
              <Input
                placeholder="e.g., State Bank of India"
                value={form.bankName}
                onChange={e => handleChange('bankName', e.target.value)}
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-navy-200 text-sm">Account Number</Label>
              <Input
                placeholder="Your bank account number"
                value={form.accountNumber}
                onChange={e => handleChange('accountNumber', e.target.value)}
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-navy-200 text-sm">IFSC Code</Label>
              <Input
                placeholder="e.g., SBIN0001234"
                value={form.ifscCode}
                onChange={e => handleChange('ifscCode', e.target.value.toUpperCase())}
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400 uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-navy-200 text-sm">Internet Banking User ID</Label>
              <Input
                placeholder="Your net banking login ID"
                value={form.internetBankingId}
                onChange={e => handleChange('internetBankingId', e.target.value)}
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
              />
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-500/40 rounded-lg px-4 py-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className="bg-gold-500/10 border border-gold-400/20 rounded-lg px-4 py-3">
              <p className="text-gold-300 text-xs">
                🔒 Your bank details are secure. Admin will verify within 24 hours.
              </p>
            </div>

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
              ) : 'Submit for Verification'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
