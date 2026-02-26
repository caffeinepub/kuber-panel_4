import { useState, useEffect, useRef } from 'react';
import { Activity, ArrowDownCircle, ArrowUpCircle, TrendingUp, Percent } from 'lucide-react';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession, getInvestments, getWithdrawals } from '../lib/auth';

interface ActivityItem {
  id: string;
  type: 'credit' | 'debit';
  label: string;
  amount: number;
  commissionAmount?: number;
  fundingPercent?: number;
  date: number;
  fundType?: string;
  entryType: 'investment' | 'commission' | 'withdrawal';
}

function formatDateTime(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export default function LiveFundActivityPage() {
  const session = getAuthSession();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const buildActivities = (): ActivityItem[] => {
    const investments = getInvestments(session?.email);
    const withdrawals = getWithdrawals(session?.email);

    const items: ActivityItem[] = [
      // Investment entries (debit — money going into fund)
      ...investments.map(inv => ({
        id: inv.id,
        type: 'debit' as const,
        label: `${inv.fundType} Fund Investment`,
        amount: inv.amount,
        fundingPercent: inv.commissionRate,
        commissionAmount: Math.round((inv.amount * inv.commissionRate) / 100),
        date: inv.createdAt,
        fundType: inv.fundType,
        entryType: 'investment' as const,
      })),
      // Commission credit entries
      ...investments.map(inv => ({
        id: inv.id + '_comm',
        type: 'credit' as const,
        label: `${inv.fundType} Fund Commission`,
        amount: Math.round((inv.amount * inv.commissionRate) / 100),
        fundingPercent: inv.commissionRate,
        commissionAmount: Math.round((inv.amount * inv.commissionRate) / 100),
        date: inv.createdAt + 2000,
        fundType: inv.fundType,
        entryType: 'commission' as const,
      })),
      // Withdrawal entries (debit)
      ...withdrawals.map(w => ({
        id: w.id,
        type: 'debit' as const,
        label: `Withdrawal via ${w.method}`,
        amount: w.amount,
        date: w.requestedAt,
        entryType: 'withdrawal' as const,
      })),
    ].sort((a, b) => b.date - a.date);

    return items;
  };

  useEffect(() => {
    setActivities(buildActivities());
    // Poll every 5 seconds for real-time updates
    intervalRef.current = setInterval(() => {
      setActivities(buildActivities());
      setLastRefresh(Date.now());
    }, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const totalCredit = activities.filter(a => a.type === 'credit').reduce((s, a) => s + a.amount, 0);
  const totalDebit = activities.filter(a => a.type === 'debit').reduce((s, a) => s + a.amount, 0);

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Live Fund Activity" showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Header Card */}
        <div className="bg-navy-900 border border-gold-400/20 rounded-2xl p-5 mb-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-900/60 border border-teal-500/30 flex items-center justify-center">
            <Activity size={20} className="text-teal-400" />
          </div>
          <div>
            <h2 className="text-white font-bold">Live Fund Activity</h2>
            <p className="text-navy-400 text-xs">{activities.length} transactions</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs">Live</span>
          </div>
        </div>

        {/* Summary Row */}
        {activities.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-navy-900 border border-green-500/20 rounded-xl p-3 text-center">
              <p className="text-green-400 font-bold text-lg">+₹{totalCredit.toLocaleString('en-IN')}</p>
              <p className="text-navy-400 text-xs mt-0.5">Total Commission Earned</p>
            </div>
            <div className="bg-navy-900 border border-red-500/20 rounded-xl p-3 text-center">
              <p className="text-red-400 font-bold text-lg">-₹{totalDebit.toLocaleString('en-IN')}</p>
              <p className="text-navy-400 text-xs mt-0.5">Total Invested / Withdrawn</p>
            </div>
          </div>
        )}

        {/* Last refresh */}
        <p className="text-navy-600 text-xs text-right mb-3">
          Last updated: {formatDateTime(lastRefresh)}
        </p>

        {activities.length === 0 ? (
          <div className="bg-navy-900 border border-navy-700 rounded-2xl p-10 text-center">
            <Activity size={40} className="text-navy-600 mx-auto mb-3" />
            <p className="text-navy-400">No activity yet.</p>
            <p className="text-navy-500 text-sm mt-1">Your fund transactions will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities.map(activity => (
              <div
                key={activity.id}
                className="bg-navy-900 border border-navy-700/60 rounded-xl p-4"
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    activity.type === 'credit'
                      ? 'bg-green-900/40 border border-green-500/30'
                      : 'bg-red-900/40 border border-red-500/30'
                  }`}>
                    {activity.type === 'credit'
                      ? <ArrowDownCircle size={20} className="text-green-400" />
                      : <ArrowUpCircle size={20} className="text-red-400" />
                    }
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-white text-sm font-semibold leading-tight">{activity.label}</p>
                      <p className={`font-bold text-sm flex-shrink-0 ${activity.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                        {activity.type === 'credit' ? '+' : '-'}₹{activity.amount.toLocaleString('en-IN')}
                      </p>
                    </div>

                    {/* Date/Time */}
                    <p className="text-navy-500 text-xs mt-1">{formatDateTime(activity.date)}</p>

                    {/* Funding % and Commission Calculation */}
                    {activity.fundingPercent !== undefined && activity.entryType !== 'withdrawal' && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 bg-gold-900/30 border border-gold-500/20 text-gold-400 text-xs px-2 py-0.5 rounded-full">
                          <Percent size={10} />
                          {activity.fundingPercent}% Funding Rate
                        </span>
                        {activity.entryType === 'investment' && activity.commissionAmount !== undefined && (
                          <span className="inline-flex items-center gap-1 bg-green-900/30 border border-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full">
                            <TrendingUp size={10} />
                            Commission: ₹{activity.commissionAmount.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Entry type badge */}
                    <div className="mt-1.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        activity.entryType === 'commission'
                          ? 'bg-green-900/20 border-green-500/20 text-green-500'
                          : activity.entryType === 'investment'
                          ? 'bg-blue-900/20 border-blue-500/20 text-blue-400'
                          : 'bg-orange-900/20 border-orange-500/20 text-orange-400'
                      }`}>
                        {activity.entryType === 'commission' ? 'Commission Credit'
                          : activity.entryType === 'investment' ? 'Fund Investment'
                          : 'Withdrawal'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
