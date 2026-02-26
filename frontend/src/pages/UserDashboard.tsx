import { useNavigate } from '@tanstack/react-router';
import {
  Building2, Gamepad2, TrendingUp, Landmark, BarChart3,
  DollarSign, Activity, ArrowUpCircle, Key, HeadphonesIcon,
  History, Lock
} from 'lucide-react';
import BrandedHeader from '../components/BrandedHeader';
import { getAuthSession } from '../lib/auth';

interface DashboardOption {
  id: number;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  route: string;
  color: string;
  requiresActivation: boolean;
}

export default function UserDashboard() {
  const navigate = useNavigate();
  const session = getAuthSession();
  const isActivated = session?.isActivated ?? false;

  const options: DashboardOption[] = [
    {
      id: 1, label: 'Add Bank Account', sublabel: 'Link your bank',
      icon: <Building2 size={28} />, route: '/add-bank-account',
      color: 'from-blue-900/60 to-blue-800/40', requiresActivation: true,
    },
    {
      id: 2, label: '15% Gaming Fund', sublabel: '15% Commission',
      icon: <Gamepad2 size={28} />, route: '/fund/gaming',
      color: 'from-purple-900/60 to-purple-800/40', requiresActivation: true,
    },
    {
      id: 3, label: '30% Stock Fund', sublabel: '30% Commission',
      icon: <TrendingUp size={28} />, route: '/fund/stock',
      color: 'from-green-900/60 to-green-800/40', requiresActivation: true,
    },
    {
      id: 4, label: '30% Political Fund', sublabel: '30% Commission',
      icon: <Landmark size={28} />, route: '/fund/political',
      color: 'from-red-900/60 to-red-800/40', requiresActivation: true,
    },
    {
      id: 5, label: '25% Mixed Fund', sublabel: '25% Commission',
      icon: <BarChart3 size={28} />, route: '/fund/mixed',
      color: 'from-orange-900/60 to-orange-800/40', requiresActivation: true,
    },
    {
      id: 6, label: 'My Commission', sublabel: 'Live earnings',
      icon: <DollarSign size={28} />, route: '/my-commission',
      color: 'from-gold-900/60 to-gold-800/40', requiresActivation: true,
    },
    {
      id: 7, label: 'Live Fund Activity', sublabel: 'Real-time activity',
      icon: <Activity size={28} />, route: '/live-fund-activity',
      color: 'from-teal-900/60 to-teal-800/40', requiresActivation: true,
    },
    {
      id: 8, label: 'Withdrawal', sublabel: 'USDT / UPI / Bank',
      icon: <ArrowUpCircle size={28} />, route: '/withdrawal',
      color: 'from-emerald-900/60 to-emerald-800/40', requiresActivation: true,
    },
    {
      id: 9, label: 'Activation', sublabel: 'Enter your code',
      icon: <Key size={28} />, route: '/activation',
      color: 'from-gold-900/60 to-gold-800/40', requiresActivation: false,
    },
    {
      id: 10, label: 'Contact Support', sublabel: 'Telegram & WhatsApp',
      icon: <HeadphonesIcon size={28} />, route: '/contact-support',
      color: 'from-sky-900/60 to-sky-800/40', requiresActivation: true,
    },
    {
      id: 11, label: 'Withdrawal History', sublabel: 'Past transactions',
      icon: <History size={28} />, route: '/withdrawal-history',
      color: 'from-slate-800/60 to-slate-700/40', requiresActivation: true,
    },
  ];

  const handleOptionClick = (option: DashboardOption) => {
    if (option.requiresActivation && !isActivated) return;
    navigate({ to: option.route as Parameters<typeof navigate>[0]['to'] });
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Dashboard" />

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-navy-800 to-navy-900 border border-gold-400/20 rounded-2xl p-5 mb-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-navy-300 text-sm">Welcome back,</p>
              <h2 className="text-gold-400 font-bold text-xl">{session?.name || 'User'}</h2>
            </div>
            <div className="text-right">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                isActivated
                  ? 'bg-green-900/40 text-green-400 border-green-500/30'
                  : 'bg-red-900/40 text-red-400 border-red-500/30'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isActivated ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
                {isActivated ? 'Active' : 'Inactive'}
              </div>
            </div>
          </div>
          {!isActivated && (
            <div className="mt-3 bg-gold-500/10 border border-gold-400/20 rounded-lg px-3 py-2">
              <p className="text-gold-300 text-xs">
                ⚠️ Your account is not activated. Click <strong>Activation</strong> (option 9) to enter your code.
              </p>
            </div>
          )}
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {options.map((option) => {
            const locked = option.requiresActivation && !isActivated;
            return (
              <button
                key={option.id}
                onClick={() => handleOptionClick(option)}
                disabled={locked}
                className={`relative bg-gradient-to-br ${option.color} border rounded-2xl p-4 text-left transition-all duration-200 group
                  ${locked
                    ? 'border-navy-700/40 opacity-50 cursor-not-allowed'
                    : 'border-gold-400/20 hover:border-gold-400/50 hover:shadow-gold hover:-translate-y-0.5 cursor-pointer active:scale-95'
                  }
                  ${option.id === 9 ? 'border-gold-400/40 ring-1 ring-gold-400/20' : ''}
                `}
              >
                {/* Option number */}
                <span className="absolute top-2 right-2 text-navy-500 text-xs font-mono">#{option.id}</span>

                {/* Lock icon for inactive */}
                {locked && (
                  <div className="absolute top-2 left-2">
                    <Lock size={12} className="text-navy-500" />
                  </div>
                )}

                <div className={`mb-3 ${locked ? 'text-navy-500' : 'text-gold-400 group-hover:text-gold-300 transition-colors'}`}>
                  {option.icon}
                </div>
                <p className={`font-semibold text-sm leading-tight ${locked ? 'text-navy-500' : 'text-white'}`}>
                  {option.label}
                </p>
                <p className={`text-xs mt-0.5 ${locked ? 'text-navy-600' : 'text-navy-300'}`}>
                  {option.sublabel}
                </p>
              </button>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 mt-4">
        <p className="text-navy-600 text-xs">
          Built with ❤️ using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-600 hover:text-gold-400 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
