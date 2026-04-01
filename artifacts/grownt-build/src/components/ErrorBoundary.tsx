import { Component, type ReactNode, type ErrorInfo } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-[100dvh] w-full flex flex-col items-center justify-center gap-4 p-6"
          style={{ backgroundColor: "#dfdecb" }}
        >
          <h1 className="text-xl font-bold" style={{ color: "#1a2437" }}>
            Algo deu errado
          </h1>
          <p className="text-sm text-center max-w-md" style={{ color: "#555" }}>
            {this.state.error?.message ?? "Erro inesperado na aplicacao."}
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="rounded-full bg-[#f15f38] hover:bg-[#d94e2a] text-white"
          >
            Recarregar
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
