import { useState } from 'react';
import { KeyRound, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LoginPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

export default function LoginPage({ onBack, onSuccess }: LoginPageProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await login(code);

    if (result.success) {
      onSuccess();
    } else {
      setError(result.error || 'Codigo incorrecto');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex flex-col">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-800/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
      </div>

      <button
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-neutral-400 hover:text-white transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-medium">Volver</span>
      </button>

      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-12">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-gradient-to-b from-amber-700/20 to-transparent rounded-full blur-2xl scale-150" />
              <img
                src="/logo_sin_fondo.png"
                alt="Circulo Emeritense"
                className="relative w-32 h-32 mx-auto object-contain drop-shadow-2xl"
              />
            </div>
            <h1 className="mt-8 text-3xl font-light text-white tracking-wide">
              Area de Socios
            </h1>
            <p className="mt-3 text-neutral-500 text-sm">
              Introduce tu codigo de acceso para continuar
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-700/20 via-amber-600/20 to-amber-700/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
              <div className="relative">
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500 group-focus-within:text-amber-600 transition-colors" />
                <input
                  type="password"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(null);
                  }}
                  placeholder="Codigo de acceso"
                  className="w-full pl-12 pr-4 py-4 bg-neutral-900/80 border border-neutral-800 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-amber-700/50 focus:ring-1 focus:ring-amber-700/50 transition-all duration-300 text-center tracking-[0.3em] uppercase"
                  autoFocus
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-red-400 text-sm animate-pulse">
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full py-4 bg-gradient-to-r from-amber-800 via-amber-700 to-amber-800 text-white font-semibold rounded-xl hover:from-amber-700 hover:via-amber-600 hover:to-amber-700 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-amber-900/30 hover:shadow-amber-800/40 flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Verificando...</span>
                </>
              ) : (
                <span>Acceder</span>
              )}
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-neutral-800/50">
            <p className="text-center text-neutral-600 text-xs">
              Si no dispones de un codigo de acceso, contacta con la administracion del Circulo Emeritense.
            </p>
          </div>
        </div>
      </div>

      <footer className="py-6 text-center">
        <p className="text-neutral-700 text-xs">
          Circulo Emeritense - Todos los derechos reservados
        </p>
      </footer>
    </div>
  );
}
