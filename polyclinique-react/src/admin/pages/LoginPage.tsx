import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAdmin } from '../context';

const LoginPage = () => {
  const { login, isLoading } = useAdmin();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    const success = await login(email, password);
    
    if (success) {
      navigate('/admin');
    } else {
      setError('Email ou mot de passe incorrect.');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-gray-900">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <h1 className="text-3xl font-bold text-primary dark:text-white">
                Dukire<span className="text-secondary">Tubane</span>
              </h1>
            </Link>
            <p className="text-gray-500 mt-2">Administration de la Polyclinique</p>
          </div>

          {/* Welcome */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Bienvenue! 👋</h2>
            <p className="text-gray-500 mt-1">Connectez-vous pour accéder à l'espace d'administration.</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3">
              <i className="bi bi-exclamation-circle text-red-500"></i>
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Adresse email
              </label>
              <div className="relative">
                <i className="bi bi-envelope absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@dukiretubane.bi"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <i className="bi bi-lock absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">Se souvenir de moi</span>
              </label>
              <a href="#" className="text-sm text-secondary hover:underline">
                Mot de passe oublié?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary/50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <i className="bi bi-arrow-clockwise animate-spin"></i>
                  Connexion en cours...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right"></i>
                  Se connecter
                </>
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1">
              <i className="bi bi-info-circle"></i>
              Identifiants de démonstration:
            </p>
            <div className="space-y-1 text-sm">
              <p className="text-gray-600 dark:text-gray-300">
                <span className="font-medium">Email:</span> admin@dukiretubane.bi
              </p>
              <p className="text-gray-600 dark:text-gray-300">
                <span className="font-medium">Mot de passe:</span> admin123
              </p>
            </div>
          </div>

          {/* Back to site */}
          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-gray-500 hover:text-secondary transition-colors">
              <i className="bi bi-arrow-left mr-1"></i>
              Retour au site
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side - Image/Branding */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary to-primary/80 items-center justify-center p-12">
        <div className="max-w-md text-center text-white">
          <div className="w-24 h-24 bg-white/20 rounded-full mx-auto mb-8 flex items-center justify-center">
            <i className="bi bi-shield-check text-5xl"></i>
          </div>
          <h2 className="text-3xl font-bold mb-4">Espace Administration</h2>
          <p className="text-white/80 text-lg mb-8">
            Gérez efficacement votre polyclinique avec notre interface d'administration moderne et intuitive.
          </p>
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-calendar-check text-2xl mb-2"></i>
              <p className="font-semibold">Rendez-vous</p>
              <p className="text-sm text-white/70">Gestion complète</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-people text-2xl mb-2"></i>
              <p className="font-semibold">Patients</p>
              <p className="text-sm text-white/70">Base de données</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-newspaper text-2xl mb-2"></i>
              <p className="font-semibold">Contenu</p>
              <p className="text-sm text-white/70">Publications</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <i className="bi bi-graph-up text-2xl mb-2"></i>
              <p className="font-semibold">Statistiques</p>
              <p className="text-sm text-white/70">Analyses</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
