import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { FIRM } from '../../../shared/firm.js';
import { adminApi } from '../../lib/adminApi';
import { Logo } from '../Brand';

export function AdminLogin({
  onSuccess,
  onBack,
}: {
  onSuccess: (token: string) => void;
  onBack: () => void;
}) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoPassword, setDemoPassword] = useState<string | null>(null);

  useEffect(() => {
    adminApi.config().then((cfg) => setDemoPassword(cfg.demoPassword)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.login(password);
      onSuccess(res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-navy-950 text-ivory-50">
      <div className="dark-grain relative hidden w-[46%] flex-col justify-between border-r border-ivory-50/10 p-12 lg:flex">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: 'url(/images/hero-office.jpg)' }} aria-hidden="true" />
        <div className="relative">
          <Logo light />
          <div className="mt-24 max-w-md">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">Staff Portal</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.1]">
              Firm <em className="font-normal italic text-gold-400">administration</em>
            </h1>
            <p className="mt-5 text-[14px] leading-relaxed text-ivory-200/75">
              Manage consultations, control lawyer availability, review client enquiries and export firm records from one place.
            </p>
          </div>
        </div>
        <div className="relative flex items-center gap-3 text-[11px] text-ivory-200/60">
          <ShieldCheck className="h-4 w-4 text-gold-400" />
          Authorised firm personnel only · All activity is confidential
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="lg:hidden"><Logo light /></div>
          <div className="lg:mt-0 mt-12">
            <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-gold-500/40 bg-gold-500/10 text-gold-300">
              <KeyRound className="h-5 w-5" />
            </div>
            <h2 className="mt-6 text-4xl font-semibold">Admin sign in</h2>
            <p className="mt-2 text-[13.5px] text-ivory-200/65">
              Enter your administrator password to access the dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-200/70">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400/80" />
                <input
                  id="admin-password"
                  type="password"
                  autoFocus
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-sm border border-ivory-50/20 bg-navy-900 px-4 py-3.5 pl-11 text-sm text-ivory-50 placeholder:text-ivory-200/35 outline-none transition focus:border-gold-400"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 border-l-2 border-red-400 bg-red-500/10 px-4 py-3 text-[12.5px] text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-4">
              {loading ? 'Signing in...' : 'Enter Dashboard'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {demoPassword && (
            <div className="mt-7 border border-gold-500/30 bg-gold-500/10 p-4 text-[12px] leading-relaxed text-ivory-200/80">
              <p className="font-semibold text-gold-300">Demo mode (no ADMIN_PASSWORD set)</p>
              <p className="mt-1">
                Password: <code className="rounded bg-navy-950 px-2 py-0.5 font-mono text-gold-300">{demoPassword}</code>
              </p>
              <p className="mt-2 text-[11px] text-ivory-200/55">
                Set the <code>ADMIN_PASSWORD</code> environment variable on Render before going live.
              </p>
            </div>
          )}

          <button
            onClick={onBack}
            className="mt-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ivory-200/60 transition hover:text-gold-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to {FIRM.name}
          </button>
        </div>
      </div>
    </div>
  );
}
