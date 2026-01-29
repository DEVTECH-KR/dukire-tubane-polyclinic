import { Link } from 'react-router-dom';

interface PageTitleProps {
  title: string;
  description?: string;
  breadcrumbs?: { label: string; path?: string }[];
}

const PageTitle = ({ title, description, breadcrumbs }: PageTitleProps) => {
  return (
    <div className="page-title">
      <div className="heading py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="heading-title text-white">{title}</h1>
            {description && (
              <p className="text-gray-200 mt-4 text-lg">{description}</p>
            )}
          </div>
        </div>
      </div>
      {breadcrumbs && (
        <nav className="breadcrumbs">
          <div className="container mx-auto px-4">
            <ol className="flex items-center justify-center gap-2 text-sm">
              {breadcrumbs.map((item, index) => (
                <li key={index} className="flex items-center gap-2">
                  {index > 0 && <span className="text-gray-400">/</span>}
                  {item.path ? (
                    <Link to={item.path} className="text-gray-200 hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-white font-medium">{item.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </nav>
      )}
    </div>
  );
};

export default PageTitle;
