import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowUpCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession, getInvestments, getWithdrawals, getBankAccounts, saveWithdrawal, generateId } from '../lib/auth';

type WithdrawalMethod = 'USDT' | 'UPI' | 'Bank';

export default function WithdrawalPage() {
  const navigate = useNavigate();
  const session = getAuthSession();
  const investments = getInvestments(session?.email);
  const existingWithdrawals = getWithdrawals(session?.email);
  const bankAccounts = getBankAccounts(session?.email).filter(b => b.verified);

  const totalCommission = investments.reduce((sum, inv) => sum + (inv.amount * inv.commissionRate) / 100, 0);
  const totalWithdrawn = existingWithdrawals
    .filter(w => w.status !== 'rejected')
    .reduce((sum, w) => sum + w.amount, 0);
  const availableBalance = Math.max(0, totalCommission - totalWithdrawn);

  const [method, setMethod] = useState<WithdrawalMethod>('USDT');
  const [amount, setAmount] = useState('');
  const [usdtAddress, setUsdtAddress] = useState('');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amt = Number(amount);
    if (!amount || isNaN(amt) || amt <= 0) { setError('Please enter a valid amount.'); return; }
    if (amt > availableBalance) { setError(`Amount exceeds available balance of ₹${availableBalance.toFixed(2)}.`); return; }
    if (method === 'USDT' && !usdtAddress) { setError('Please enter your USDT wallet address.'); return; }
    if (method === 'UPI' && !upiId) { setError('Please enter your UPI ID.'); return; }
    if (method === 'Bank' && !selectedBank) { setError('Please select a bank account.'); return; }

    let methodDetails = '';
    if (method === 'USDT') methodDetails = usdtAddress;
    else if (method === 'UPI') methodDetails = upiId;
    else {
      const bank = bankAccounts.find(b => b.id === selectedBank);
      methodDetails = bank ? `${bank.bankName} ****${bank.accountNumber.slice(-4)}` : selectedBank;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    saveWithdrawal({
      id: generateId(),
      userEmail: session?.email || '',
      amount: amt,
      method,
      methodDetails,
      status: 'pending',
      requestedAt: Date.now(),
    });
    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-navy-950">
        <BrandedHeader title="Withdrawal" showBack />
        <div className="max-w-md mx-auto px-4 py-16 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-green-900/40 border border-green-500/30 flex items-center justify-center mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Withdrawal Requested!</h2>
          <p className="text-navy-300 mb-2">Your withdrawal request has been submitted.</p>
          <p className="text-navy-400 text-sm mb-8">Admin will process it within 24-48 hours.</p>
          <Button onClick={() => navigate({ to: '/dashboard' })} className="bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold px-8 py-3 rounded-xl">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Withdrawal" showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-emerald-900/40 to-navy-900 border border-emerald-500/30 rounded-2xl p-5 mb-6">
          <p className="text-navy-300 text-sm mb-1">Available Balance</p>
          <h2 className="text-3xl font-black text-emerald-400">₹{availableBalance.toFixed(2)}</h2>
          <p className="text-navy-500 text-xs mt-1">Total Commission: ₹{totalCommission.toFixed(2)} | Withdrawn: ₹{totalWithdrawn.toFixed(2)}</p>
        </div>

        {/* Withdrawal Form */}
        <div className="bg-navy-900 border border-gold-400/20 rounded-2xl p-6 shadow-xl">
          <h3 className="text-white font-bold text-lg mb-5 flex items-center gap-2">
            <ArrowUpCircle size={20} className="text-gold-400" />
            Request Withdrawal
          </h3>

          {/* Method Selection */}
          <div className="mb-5">
            <Label className="text-navy-200 text-sm mb-3 block">Withdrawal Method</Label>
            <div className="grid grid-cols-3 gap-2">
              {(['USDT', 'UPI', 'Bank'] as WithdrawalMethod[]).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`py-2.5 px-3 rounded-xl text-sm font-semibold border transition-all ${
                    method === m
                      ? 'bg-gold-500/20 border-gold-400 text-gold-400'
                      : 'bg-navy-800 border-navy-600 text-navy-300 hover:border-navy-500'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-navy-200 text-sm">Amount (₹)</Label>
              <Input
                type="number"
                placeholder={`Max: ₹${availableBalance.toFixed(2)}`}
                value={amount}
                onChange={e => setAmount(e.target.value)}
                max={availableBalance}
                min="1"
                className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
              />
            </div>

            {method === 'USDT' && (
              <div className="space-y-2">
                <Label className="text-navy-200 text-sm">USDT Wallet Address (TRC20)</Label>
                <Input
                  placeholder="Enter your USDT wallet address"
                  value={usdtAddress}
                  onChange={e => setUsdtAddress(e.target.value)}
                  className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
                />
              </div>
            )}

            {method === 'UPI' && (
              <div className="space-y-2">
                <Label className="text-navy-200 text-sm">UPI ID</Label>
                <Input
                  placeholder="e.g., yourname@upi"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  className="bg-navy-800 border-navy-600 text-white placeholder:text-navy-500 focus:border-gold-400"
                />
              </div>
            )}

            {method === 'Bank' && (
              <div className="space-y-2">
                <Label className="text-navy-200 text-sm">Select Bank Account</Label>
                {bankAccounts.length === 0 ? (
                  <p className="text-navy-400 text-sm">No verified bank accounts. <a href="/add-bank-account" className="text-gold-400">Add one</a></p>
                ) : (
                  <select
                    value={selectedBank}
                    onChange={e => setSelectedBank(e.target.value)}
                    className="w-full bg-navy-800 border border-navy-600 text-white rounded-lg px-3 py-2 focus:border-gold-400 focus:outline-none"
                  >
                    <option value="">Select bank account</option>
                    {bankAccounts.map(bank => (
                      <option key={bank.id} value={bank.id}>
                        {bank.bankName} — ****{bank.accountNumber.slice(-4)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {error && (
              <div className="bg-red-900/30 border border-red-500/40 rounded-lg px-4 py-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || availableBalance <= 0}
              className="w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold py-3 rounded-xl disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-navy-900/40 border-t-navy-900 rounded-full animate-spin" />
                  Processing...
                </span>
              ) : 'Request Withdrawal'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
