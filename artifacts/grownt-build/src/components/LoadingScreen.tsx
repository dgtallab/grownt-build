export default function LoadingScreen() {
  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col items-center justify-center gap-6"
      style={{ backgroundColor: "#dfdecb" }}
      data-testid="loading-screen"
    >
      <div className="animate-pulse">
        <img
          src={`${import.meta.env.BASE_URL}assets/logo-grownt.png`}
          alt="Grownt"
          className="h-10"
        />
      </div>
      <p
        className="text-sm font-medium tracking-wide"
        style={{ color: "#1a2437" }}
      >
        Autenticando...
      </p>
    </div>
  );
}
