const ForbiddenPage = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="max-w-md w-full rounded-xl bg-white/10 dark:bg-black/10 p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Accès refusé</h1>
        <p className="opacity-80">
          Vous n’avez pas les permissions nécessaires pour accéder à cette page.
        </p>
      </div>
    </div>
  );
};

export default ForbiddenPage;
