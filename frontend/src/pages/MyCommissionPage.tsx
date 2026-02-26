import { DollarSign, TrendingUp } from 'lucide-react';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession, getInvestments } from '../lib/auth';

export default function MyCommissionPage() {
  const session = getAuthSession();
  const investments = getInvestments(session?.email);

  const fundSummary = investments.reduce((acc, inv) => {
    const key = inv.fundType;
    if (!acc[key]) acc[key] = { total: 0, commission: 0, count: 0 };
    acc[key].total += inv.amount;
    acc[key].commission += (inv.amount * inv.commissionRate) / 100;
    acc[key].count += 1;
    return acc;
  }, {} as Record<string, { total: number; commission: number; count: number }>);

  const totalCommission = Object.values(fundSummary).reduce((sum, f) => sum + f.commission, 0);
  const totalInvested = Object.values(fundSummary).reduce((sum, f) => sum + f.total, 0);

  const fundColors: Record<string, string> = {
    Gaming: 'border-purple-500/30 bg-purple-900/20',
    Stock: 'border-green-500/30 bg-green-900/20',
    Political: 'border-red-500/30 bg-red-900/20',
    Mixed: 'border-orange-500/30 bg-orange-900/20',
  };

  const fundRates: Record<string, number> = {
    Gaming: 15, Stock: 30, Political: 30, Mixed: 25,
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="My Commission" showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Total Commission Card */}
        <div className="bg-gradient-to-br from-gold-900/40 to-navy-900 border border-gold-400/30 rounded-2xl p-6 mb-6 shadow-gold">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gold-500/20 border border-gold-400/30 flex items-center justify-center">
              <DollarSign size={24} className="text-gold-400" />
            </div>
            <div>
              <p className="text-navy-300 text-sm">Total Commission Earned</p>
              <h2 className="text-3xl font-black text-gold-400">₹{totalCommission.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
            </div>
          </div>
          <div className="flex justify-between text-sm border-t border-gold-400/10 pt-3">
            <span className="text-navy-400">Total Invested</span>
            <span className="text-white font-semibold">₹{totalInvested.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Fund Breakdown */}
        <h3 className="text-gold-300 font-semibold text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
          <TrendingUp size={16} />
          Commission Breakdown
        </h3>

        {Object.keys(fundSummary).length === 0 ? (
          <div className="bg-navy-900 border border-navy-700 rounded-2xl p-8 text-center">
            <p className="text-navy-400 mb-2">No investments yet.</p>
            <p className="text-navy-500 text-sm">Start investing in a fund to earn commissions.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(fundSummary).map(([fund, data]) => (
              <div key={fund} className={`border rounded-xl p-4 ${fundColors[fund] || 'border-navy-700 bg-navy-800/40'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-semibold">{fund} Fund</span>
                  <span className="text-navy-400 text-xs">{fundRates[fund] || 0}% rate</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-navy-500 text-xs">Invested</p>
                    <p className="text-white font-medium">₹{data.total.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-navy-500 text-xs">Commission</p>
                    <p className="text-gold-400 font-bold">₹{data.commission.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-navy-500 text-xs">Investments</p>
                    <p className="text-white font-medium">{data.count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalCommission > 0 && (
          <div className="mt-6 bg-navy-900 border border-gold-400/20 rounded-xl p-4 text-center">
            <p className="text-navy-400 text-sm mb-3">Ready to withdraw your earnings?</p>
            <a href="/withdrawal" className="inline-block bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold px-6 py-2 rounded-xl text-sm transition-colors">
              Withdraw Now
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
