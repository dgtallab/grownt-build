import { HardHat } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col items-center justify-center gap-6"
      style={{ backgroundColor: "#dfdecb" }}
      data-testid="loading-screen"
    >
      <div className="animate-pulse">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: "#1a2437" }}
        >
          <HardHat className="h-8 w-8 text-white" />
        </div>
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
