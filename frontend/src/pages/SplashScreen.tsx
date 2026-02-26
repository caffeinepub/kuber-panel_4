import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate({ to: '/login' });
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{
        backgroundImage: 'url(/assets/generated/splash-bg.dim_1080x1920.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-navy-950/80" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-8 text-center">
        {/* Logo */}
        <div className="relative">
          <div className="w-44 h-44 rounded-full overflow-hidden flex items-center justify-center">
            <img
              src="/assets/generated/kuber-panel-logo.dim_512x512.png"
              alt="Kuber Panel Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -inset-2 rounded-full border-2 border-gold-400/30 animate-ping" />
        </div>

        {/* Loading dots */}
        <div className="flex gap-2 mt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-gold-400 animate-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>

      {/* Bottom tagline */}
      <div className="absolute bottom-12 z-10 text-center">
        <p className="text-navy-300 text-xs tracking-widest uppercase">
          Wealth • Growth • Security
        </p>
      </div>
    </div>
  );
}
