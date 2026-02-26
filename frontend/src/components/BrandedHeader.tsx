import { useNavigate } from '@tanstack/react-router';
import { LogOut, Shield } from 'lucide-react';
import { clearAuthSession, getAuthSession } from '../lib/auth';

interface BrandedHeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}

export default function BrandedHeader({ title, showBack, onBack }: BrandedHeaderProps) {
  const navigate = useNavigate();
  const session = getAuthSession();

  const handleLogout = () => {
    clearAuthSession();
    navigate({ to: '/login' });
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (session?.isAdmin) {
      navigate({ to: '/admin-dashboard' });
    } else {
      navigate({ to: '/dashboard' });
    }
  };

  return (
    <header className="bg-navy-900 border-b border-gold-400/20 sticky top-0 z-50 shadow-lg">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={handleBack}
              className="text-gold-400 hover:text-gold-300 transition-colors mr-1"
              aria-label="Go back"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
            </button>
          )}
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
            <img
              src="/assets/generated/kuber-panel-logo.dim_512x512.png"
              alt="Kuber Panel"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-gold-400 font-black text-sm tracking-widest font-display">KUBER PANEL</span>
              {session?.isAdmin && (
                <span className="flex items-center gap-0.5 bg-gold-500/20 text-gold-400 text-xs px-1.5 py-0.5 rounded-full border border-gold-400/30">
                  <Shield size={10} />
                  Admin
                </span>
              )}
            </div>
            {title && <p className="text-navy-300 text-xs">{title}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {session && (
            <span className="text-navy-300 text-xs hidden sm:block truncate max-w-[120px]">{session.name}</span>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-navy-400 hover:text-red-400 transition-colors text-xs"
            title="Logout"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
