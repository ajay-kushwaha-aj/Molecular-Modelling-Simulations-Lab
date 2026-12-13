import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { API_BASE, fetchAdminMe, loginWithGoogle } from '../../lib/cmsApi';
import { SeoHead } from '../../components/common/SeoHead';
import { useTheme } from '../../context/ThemeContext';
import mmsLabLogo from '../../assets/mms-lab-logo.png';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || '';

  useEffect(() => {
    let active = true;
    if (API_BASE) {
      fetchAdminMe()
        .then(() => {
          if (active) navigate('/admin', { replace: true });
        })
        .catch(() => {
          // Not logged in
        });
    }
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (!googleClientId || !API_BASE || !googleBtnRef.current) return;

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response.credential) {
            setError('Google did not return a valid ID token.');
            return;
          }
          setError(null);
          setLoading(true);
          try {
            await loginWithGoogle(response.credential, honeypotRef.current?.value || '');
            navigate('/admin', { replace: true });
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Authentication failed.');
          } finally {
            setLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: theme === 'dark' ? 'filled_black' : 'outline',
        size: 'large',
        width: 340,
        text: 'signin_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogleButton;
    document.head.appendChild(script);
  }, [googleClientId, navigate, theme]);

  return (
    <div className="admin-cms-shell relative flex min-h-screen items-center justify-center bg-[var(--admin-canvas)] px-4 py-12 text-[var(--admin-text)]">
      <SeoHead
        title="Admin Login | Molecular Modelling & Simulations Lab"
        description="Protected Principal Investigator and Content Editor portal for the Molecular Modelling & Simulations Lab."
        canonicalPath="/admin/login"
      />

      {/* Subtle top-right Light/Dark toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="fixed right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] shadow-sm transition-colors hover:bg-[var(--admin-hover)] hover:text-[var(--admin-text)]"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <div className="w-full max-w-md rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-8 shadow-sm sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-tinted)] p-2">
            <img
              src={mmsLabLogo}
              alt="Molecular Modelling & Simulations Lab Logo"
              className="h-full w-full object-contain"
            />
          </div>

          <h1 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
            MMS Lab Admin Portal
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--admin-text-muted)]">
            Sign in to manage research publications, team &amp; notices
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-tinted)]/55 p-3.5 text-xs leading-relaxed text-[var(--admin-text-secondary)]">
          <p className="flex items-center gap-1.5 font-semibold text-[var(--admin-text)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--admin-tertiary)]" />
            <span>Authorized PI &amp; Lab Editors Only</span>
          </p>
          <p className="mt-1 text-[var(--admin-text-muted)]">
            Access is verified server-side against the laboratory allowlist via Google OAuth.
          </p>
        </div>

        <div className="mt-6">
          {!API_BASE || !googleClientId ? (
            <div
              className="space-y-2 rounded-xl border p-4 text-xs"
              style={{
                borderColor: 'var(--admin-amber)',
                backgroundColor: 'var(--admin-amber-soft)',
              }}
            >
              <p className="flex items-center gap-1.5 font-semibold text-[var(--admin-text)]">
                <Lock className="h-4 w-4 shrink-0" style={{ color: 'var(--admin-amber)' }} />
                <span>Cloudflare Worker / Google OAuth Not Configured</span>
              </p>
              <p className="text-[var(--admin-text-secondary)]">
                Set <code className="font-mono">VITE_API_BASE_URL</code> and{' '}
                <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> in your environment
                variables to enable live Google Sign-In.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              {/* Hidden Bot-Trap Honeypot */}
              <input
                ref={honeypotRef}
                type="text"
                name="website_url"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="sr-only"
              />
              <div
                ref={googleBtnRef}
                className={`flex min-h-[44px] w-full justify-center ${
                  loading ? 'pointer-events-none opacity-60' : ''
                }`}
              />
              {loading && (
                <p className="font-mono text-[11px] text-[var(--admin-secondary)]">
                  Verifying Google session with Cloudflare Worker…
                </p>
              )}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs"
              style={{
                borderColor: 'var(--admin-danger)',
                backgroundColor: 'var(--admin-danger-soft)',
                color: 'var(--admin-danger)',
              }}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--admin-border)] pt-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[var(--admin-text-muted)]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--admin-tertiary)' }}
            />
            HttpOnly · Brute-Force Protected
          </span>

          <Link
            to="/"
            className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--admin-secondary)] hover:underline"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back to Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
