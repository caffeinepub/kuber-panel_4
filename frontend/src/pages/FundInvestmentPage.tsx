import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { TrendingUp, CheckCircle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession, getBankAccounts, saveInvestment, generateId } from '../lib/auth';

interface FundInvestmentPageProps {
  fundType: 'Gaming' | 'Stock' | 'Political' | 'Mixed';
  commissionRate: number;
}

const fundColors: Record<string, string> = {
  Gaming: 'from-purple-900/60 to-purple-800/40 border-purple-500/30',
  Stock: 'from-green-900/60 to-green-800/40 border-green-500/30',
  Political: 'from-red-900/60 to-red-800/40 border-red-500/30',
  Mixed: 'from-orange-900/60 to-orange-800/40 border-orange-500/30',
};

const fundIconColors: Record<string, string> = {
  Gaming: 'text-purple-400',
  Stock: 'text-green-400',
  Political: 'text-red-400',
  Mixed: 'text-orange-400',
};

export default function FundInvestmentPage({ fundType, commissionRate }: FundInvestmentPageProps) {
  const navigate = useNavigate();
  const session = getAuthSession();
  const bankAccounts = getBankAccounts(session?.email).filter(b => b.verified);
  const [selectedBank, setSelectedBank] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!selectedBank) { setError('Please select a verified bank account.'); return; }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) { setError('Please enter a valid investment amount.'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    saveInvestment({
      id: generateId(),
      userEmail: session?.email || '',
      fundType,
      commissionRate,
      bankAccountId: selectedBank,
      amount: Number(amount),
      status: 'active',
      createdAt: Date.now(),
    });
    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    const commission = (Number(amount) * commissionRate) / 100;
    return (
      <div className="min-h-screen bg-navy-950">
        <BrandedHeader title={`${commissionRate}% ${fundType} Fund`} showBack />
        <div className="max-w-md mx-auto px-4 py-16 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-green-900/40 border border-green-500/30 flex items-center justify-center mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Investment Successful!</h2>
          <p className="text-navy-300 mb-2">Your investment in <span className="text-gold-400 font-semibold">{fundType} Fund</span> is active.</p>
          <div className="bg-navy-800 border border-gold-400/20 rounded-xl p-4 mb-8 w-full">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-navy-400">Amount Invested</span>
              <span className="text-white font-semibold">₹{Number(amount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-navy-400">Expected Commission ({commissionRate}%)</span>
              <span className="text-gold-400 font-semibold">₹{commission.toLocaleString()}</span>
            </div>
          </div>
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
      <BrandedHeader title={`${commissionRate}% ${fundType} Fund`} showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Fund Info Card */}
        <div className={`bg-gradient-to-br ${fundColors[fundType]} border rounded-2xl p-5 mb-6`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white font-bold text-xl">{fundType} Fund</h2>
              <p className="text-navy-300 text-sm mt-1">Invest and earn commission</p>
            </div>
            <div className="text-right">
              <div className={`text-4xl font-black ${fundIconColors[fundType]}`}>{commissionRate}%</div>
              <p className="text-navy-400 text-xs">Commission Rate</p>
            </div>
          </div>
        </div>

        {/* Investment Form */}
        <div className="bg-navy-900 border border-gold-400/20 rounded-2xl p-6 shadow-xl">
          <h3 className="text-white font-bold text-lg mb-5 flex items-center gap-2">
            <TrendingUp size={20} className="text-gold-400" />
            Invest Now
          </h3>

          {bankAccounts.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-navy-400 mb-4">No verified bank accounts found.</p>
              <Button
                onClick={() => navigate({ to: '/add-bank-account' })}
                className="bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold rounded-xl"
              >
                <Plus size={16} className="mr-2" />
                Add Bank Account
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-navy-200 text-sm">Select Bank Account</Label>
                <Select value={selectedBank} onValueChange={setSelectedBank}>
                  <SelectTrigger className="bg-navy-800 border-navy-600 text-white focus:border-gold-400">
                    <SelectValue placeholder="Choose verified bank account" />
                  </SelectTrigger>
                  <SelectContent className="bg-navy-800 border-navy-600">
                    {bankAccounts.map(bank => (
                      <SelectItem key={bank.id} value={bank.id} className="text-white hover:bg-navy-700">
                        {bank.bankName} — ****{bank.accountNumber.slice(-4)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-navy-200 text-sm">Investment Amount (₹)</Label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  min="1"
                  className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
                />
              </div>

              {amount && Number(amount) > 0 && (
                <div className="bg-gold-500/10 border border-gold-400/20 rounded-lg px-4 py-3">
                  <p className="text-gold-300 text-sm">
                    Expected Commission: <span className="font-bold text-gold-400">₹{((Number(amount) * commissionRate) / 100).toLocaleString()}</span>
                  </p>
                </div>
              )}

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
                    Processing...
                  </span>
                ) : `Invest in ${fundType} Fund`}
              </Button>
            </form>
          )}
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => navigate({ to: '/add-bank-account' })}
            className="text-gold-400 hover:text-gold-300 text-sm transition-colors flex items-center gap-1 mx-auto"
          >
            <Plus size={14} />
            Add another bank account
          </button>
        </div>
      </main>
    </div>
  );
}
