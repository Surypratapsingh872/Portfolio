import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Lock, ShieldCheck } from 'lucide-react';
import { isSupabaseClientConfigured, supabase } from '../../services/supabaseClient';

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60_000;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [needsMfa, setNeedsMfa] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (lockedUntil && Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      setError(`Too many failed attempts. Try again in ${secs}s.`);
      return;
    }

    if (!supabase || !isSupabaseClientConfigured) {
      setError(
        'Supabase Auth is not yet configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable secure owner login.'
      );
      return;
    }

    setLoading(true);
    try {
      if (needsMfa && factorId && challengeId) {
        const { error: verifyErr } = await supabase.auth.mfa.verify({
          factorId,
          challengeId,
          code: mfaCode.trim(),
        });
        if (verifyErr) throw verifyErr;
        navigate('/admin', { replace: true });
        return;
      }

      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInErr) {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= MAX_ATTEMPTS) {
          setLockedUntil(Date.now() + LOCKOUT_MS);
        }
        throw new Error(signInErr.message);
      }

      // Enforce optional MFA if owner has enrolled a TOTP factor
      if (data.session) {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = factors?.totp?.find((f) => f.status === 'verified');
        if (totp) {
          const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({
            factorId: totp.id,
          });
          if (!chErr && challenge) {
            setFactorId(totp.id);
            setChallengeId(challenge.id);
            setNeedsMfa(true);
            return;
          }
        }
      }

      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cinema-radial px-5 py-12 text-white">
      <div className="noise-overlay" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-wine rounded-3xl p-8 shadow-2xl sm:p-10">
          <div className="mb-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e11d48]/40 bg-[#1f060c] text-[#ff2e55]">
              <Lock className="h-6 w-6" />
            </span>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-[#ff2e55]">
              Private Owner Portal
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white">
              Admin Sign In
            </h1>
            <p className="mt-2 text-xs text-zinc-400">
              Restricted exclusively to the authorized portfolio owner via Supabase Auth and
              server-side verification.
            </p>
          </div>

          {!isSupabaseClientConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-950/35 p-3.5 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Environment setup required: configure <code>VITE_SUPABASE_URL</code>,{' '}
                <code>VITE_SUPABASE_ANON_KEY</code>, and server-side{' '}
                <code>SUPABASE_SERVICE_ROLE_KEY</code> to unlock owner sign-in.
              </span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {!needsMfa ? (
              <>
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-300"
                  >
                    Owner Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="surypratapsingh872@gmail.com"
                    className="w-full rounded-xl border border-white/10 bg-[#090305] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#ff2e55]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-300"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-white/10 bg-[#090305] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#ff2e55]"
                  />
                </div>
              </>
            ) : (
              <div>
                <label
                  htmlFor="admin-mfa"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-300"
                >
                  6-Digit MFA Authenticator Code
                </label>
                <input
                  id="admin-mfa"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="000000"
                  className="w-full rounded-xl border border-white/10 bg-[#090305] px-4 py-3 text-center font-mono text-lg tracking-[0.4em] text-white outline-none focus:border-[#ff2e55]"
                />
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-[#ff2e55]/45 bg-[#2a0710]/70 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e11d48] px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#ff2e55] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading ? 'Verifying...' : needsMfa ? 'Verify 2FA Code' : 'Authenticate'}
            </button>
          </form>

          <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            No public registration • No default passwords
          </p>
        </div>
      </div>
    </div>
  );
}
