import { useState } from 'react';
import { contactService } from '../../services';

/**
 * Newsletter Section Component
 * Displays a newsletter subscription form for visitors
 * Connected to the backend API
 */
const NewsletterSection = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate email
    if (!email.trim()) {
      setErrorMessage('Veuillez entrer votre adresse email');
      setStatus('error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMessage('Veuillez entrer une adresse email valide');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      // Call the real API
      const response = await contactService.subscribeNewsletter(email.trim(), name.trim() || undefined);
      
      if (response.success || response.message) {
        setStatus('success');
        setEmail('');
        setName('');
        
        // Reset success message after 5 seconds
        setTimeout(() => setStatus('idle'), 5000);
      }
    } catch (error: unknown) {
      setStatus('error');
      // Extract error message if available
      if (error && typeof error === 'object' && 'message' in error) {
        setErrorMessage((error as { message: string }).message);
      } else {
        setErrorMessage('Une erreur est survenue. Veuillez réessayer.');
      }
    }
  };

  return (
    <section className="py-16 bg-gradient-to-r from-primary to-primary/90">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Content */}
            <div className="text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <i className="bi bi-envelope-heart text-2xl"></i>
                </div>
                <span className="text-secondary-light font-medium">Newsletter</span>
              </div>
              <h2 className="text-3xl font-bold mb-4">
                Restez informé de notre actualité santé
              </h2>
              <p className="text-white/80 leading-relaxed">
                Inscrivez-vous à notre newsletter pour recevoir nos conseils santé, 
                les dernières actualités de la polyclinique et des offres exclusives.
              </p>
              <div className="flex items-center gap-4 mt-6">
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <i className="bi bi-check-circle text-secondary-light"></i>
                  <span>Conseils santé</span>
                </div>
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <i className="bi bi-check-circle text-secondary-light"></i>
                  <span>Actualités</span>
                </div>
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <i className="bi bi-check-circle text-secondary-light"></i>
                  <span>Événements</span>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-white rounded-2xl p-6 shadow-xl">
              {status === 'success' ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="bi bi-check-lg text-3xl text-green-600"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Merci pour votre inscription!</h3>
                  <p className="text-gray-500">
                    Vous recevrez bientôt nos actualités et conseils santé.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="newsletter-name" className="block text-sm font-medium text-gray-700 mb-1">
                      Votre nom <span className="text-gray-400">(optionnel)</span>
                    </label>
                    <input
                      type="text"
                      id="newsletter-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jean Ndayisaba"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-secondary focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor="newsletter-email" className="block text-sm font-medium text-gray-700 mb-1">
                      Adresse email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="newsletter-email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setStatus('idle'); setErrorMessage(''); }}
                      placeholder="votre@email.com"
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-secondary focus:border-transparent transition-all ${
                        status === 'error' ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    />
                    {status === 'error' && errorMessage && (
                      <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle"></i>
                        {errorMessage}
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full bg-secondary text-white py-3 px-6 rounded-xl font-semibold hover:bg-secondary-dark transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {status === 'loading' ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        <span>Inscription en cours...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-envelope-plus"></i>
                        <span>S'inscrire à la newsletter</span>
                      </>
                    )}
                  </button>
                  <p className="text-xs text-gray-500 text-center">
                    <i className="bi bi-shield-check mr-1"></i>
                    Vos données sont protégées. Désabonnement possible à tout moment.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSection;
