import { History, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession, getWithdrawals } from '../lib/auth';

const statusConfig = {
  pending: { icon: <Clock size={16} />, color: 'text-yellow-400', bg: 'bg-yellow-900/30 border-yellow-500/30', label: 'Pending' },
  approved: { icon: <CheckCircle size={16} />, color: 'text-green-400', bg: 'bg-green-900/30 border-green-500/30', label: 'Approved' },
  rejected: { icon: <XCircle size={16} />, color: 'text-red-400', bg: 'bg-red-900/30 border-red-500/30', label: 'Rejected' },
};

const methodColors: Record<string, string> = {
  USDT: 'text-teal-400',
  UPI: 'text-purple-400',
  Bank: 'text-blue-400',
};

export default function WithdrawalHistoryPage() {
  const session = getAuthSession();
  const withdrawals = getWithdrawals(session?.email).sort((a, b) => b.requestedAt - a.requestedAt);

  const totalApproved = withdrawals.filter(w => w.status === 'approved').reduce((sum, w) => sum + w.amount, 0);
  const totalPending = withdrawals.filter(w => w.status === 'pending').reduce((sum, w) => sum + w.amount, 0);

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Withdrawal History" showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-navy-900 border border-green-500/20 rounded-xl p-4">
            <p className="text-navy-400 text-xs mb-1">Total Approved</p>
            <p className="text-green-400 font-bold text-lg">₹{totalApproved.toLocaleString()}</p>
          </div>
          <div className="bg-navy-900 border border-yellow-500/20 rounded-xl p-4">
            <p className="text-navy-400 text-xs mb-1">Pending</p>
            <p className="text-yellow-400 font-bold text-lg">₹{totalPending.toLocaleString()}</p>
          </div>
        </div>

        {/* History List */}
        <div className="flex items-center gap-2 mb-4">
          <History size={16} className="text-gold-400" />
          <h3 className="text-gold-300 font-semibold text-sm uppercase tracking-wider">All Withdrawals</h3>
          <span className="text-navy-500 text-xs ml-auto">{withdrawals.length} records</span>
        </div>

        {withdrawals.length === 0 ? (
          <div className="bg-navy-900 border border-navy-700 rounded-2xl p-10 text-center">
            <AlertCircle size={40} className="text-navy-600 mx-auto mb-3" />
            <p className="text-navy-400">No withdrawal history yet.</p>
            <p className="text-navy-500 text-sm mt-1">Your withdrawal requests will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawals.map(w => {
              const status = statusConfig[w.status] || statusConfig.pending;
              return (
                <div key={w.id} className="bg-navy-900 border border-navy-700/60 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-white font-semibold">₹{w.amount.toLocaleString()}</p>
                      <p className={`text-xs font-medium ${methodColors[w.method] || 'text-navy-400'}`}>
                        via {w.method}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${status.bg} ${status.color}`}>
                      {status.icon}
                      {status.label}
                    </div>
                  </div>
                  <div className="border-t border-navy-700/40 pt-2 mt-2">
                    <p className="text-navy-500 text-xs truncate">{w.methodDetails}</p>
                    <p className="text-navy-600 text-xs mt-0.5">{new Date(w.requestedAt).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
