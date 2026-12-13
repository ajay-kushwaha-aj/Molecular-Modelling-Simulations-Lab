import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { API_BASE, fetchAdminMe, loginWithGoogle } from '../../lib/cmsApi';
import { SeoHead } from '../../components/common/SeoHead';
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
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'signin_with',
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
  }, [googleClientId, navigate]);

  return (
    <div className="min-h-[calc(100svh-68px)] flex items-center justify-center px-4 py-12 bg-[var(--bg-page)]">
      <SeoHead
        title="Admin Login | Molecular Modelling & Simulations Lab"
        description="Protected Principal Investigator and Content Editor portal for the Molecular Modelling & Simulations Lab."
        canonicalPath="/admin/login"
      />

      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3.5">
          <img
            src={mmsLabLogo}
            alt="Molecular Modelling & Simulations Lab Logo"
            className="h-12 w-12 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--brand-secondary)]">
              Protected CMS Portal
            </span>
            <h1 className="font-display text-lg font-bold leading-snug text-[var(--text-primary)]">
              Molecular Modelling &amp; Simulations Lab
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              MMS Lab Administration · University of Hyderabad
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/50 p-4 text-xs text-[var(--text-muted)] space-y-1.5 leading-relaxed">
          <p className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--brand-tertiary)]" />
            <span>Authorized Personnel Only</span>
          </p>
          <p>
            Sign in with your authorized University / Google account. Public registration is
            disabled; access is verified server-side against the laboratory allowlist.
          </p>
        </div>

        {!API_BASE || !googleClientId ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-[var(--text-primary)] space-y-2">
            <p className="font-semibold flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-amber-600" />
              <span>Cloudflare Worker / Google OAuth Not Yet Configured</span>
            </p>
            <p className="text-[var(--text-muted)]">
              Set <code className="font-mono">VITE_API_BASE_URL</code> and{' '}
              <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> in your Cloudflare Pages
              environment variables to enable live Google Sign-In.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2">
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
            <div ref={googleBtnRef} className={`min-h-[44px] ${loading ? 'pointer-events-none opacity-60' : ''}`} />
            {loading && (
              <p className="font-mono text-xs text-[var(--brand-secondary)]">
                Verifying Google token with server…
              </p>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="pt-2 border-t border-[var(--border-subtle)]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] hover:text-[var(--brand-secondary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
