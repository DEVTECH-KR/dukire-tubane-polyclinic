import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20">
      <div className="text-center px-4">
        <h1 className="text-9xl font-bold text-secondary mb-4">404</h1>
        <h2 className="text-3xl font-bold text-primary mb-4">Page Non Trouvée</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/" className="btn-primary">
            <i className="bi bi-house mr-2"></i>
            Retour à l'Accueil
          </Link>
          <Link to="/contact" className="btn-secondary">
            <i className="bi bi-envelope mr-2"></i>
            Nous Contacter
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
