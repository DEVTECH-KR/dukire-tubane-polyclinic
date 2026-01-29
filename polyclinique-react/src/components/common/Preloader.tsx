const Preloader = () => {
  return (
    <div className="preloader">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-secondary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-primary font-medium">Chargement...</p>
      </div>
    </div>
  );
};

export default Preloader;
