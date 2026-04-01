import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "@/components/ProtectedRoute";
import ObraSelecao from "@/pages/ObraSelecao";
import ObraDashboard from "@/pages/ObraDashboard";
import Etapas from "@/pages/Etapas";
import Fornecedores from "@/pages/Fornecedores";
import Financeiro from "@/pages/Financeiro";
import Compras from "@/pages/Compras";
import GanttPage from "@/pages/Gantt";
import DesignPreview from "@/pages/DesignPreview";
import Unauthorized from "@/pages/Unauthorized";

function App() {
  return (
    <TooltipProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/obras" replace />} />
        <Route
          path="/obras"
          element={
            <ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}>
              <ObraSelecao />
            </ProtectedRoute>
          }
        />
        <Route
          path="/obras/:id/dashboard"
          element={
            <ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}>
              <ObraDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/obras/:id/etapas"
          element={
            <ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}>
              <Etapas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/obras/:id/financeiro"
          element={
            <ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}>
              <Financeiro />
            </ProtectedRoute>
          }
        />
        <Route
          path="/obras/:id/compras"
          element={
            <ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}>
              <Compras />
            </ProtectedRoute>
          }
        />
        <Route
          path="/obras/:id/gantt"
          element={
            <ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}>
              <GanttPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fornecedores"
          element={
            <ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}>
              <Fornecedores />
            </ProtectedRoute>
          }
        />
        <Route path="/design-preview" element={<DesignPreview />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
