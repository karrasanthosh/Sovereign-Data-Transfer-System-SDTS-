import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';

export function LoginPage() {
  const { login, initialized, error } = useAuth();

  return (
    <div className="grid min-h-screen place-items-center bg-[linear-gradient(120deg,#132238_0%,#0a1020_45%,#1d2339_100%)] px-4">
      <div className="w-full max-w-md rounded-2xl border border-cyan-300/30 bg-slate-950/80 p-8 text-slate-100 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-200/40">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Data Space OS</h2>
            <p className="text-sm text-slate-400">Sign in with Keycloak realm DOS</p>
          </div>
        </div>

        <button
          disabled={!initialized}
          onClick={() => void login()}
          className="w-full rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
        >
          {initialized ? 'Login with Keycloak' : 'Initializing authentication...'}
        </button>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-sm text-rose-200">
            Keycloak login error: {error}
          </div>
        )}
      </div>
    </div>
  );
}
