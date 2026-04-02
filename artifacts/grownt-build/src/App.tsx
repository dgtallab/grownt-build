import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppShell from "@/components/layout/AppShell";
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

        <Route element={<ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}><AppShell /></ProtectedRoute>}>
          <Route path="/obras" element={<ObraSelecao />} />
          <Route path="/fornecedores" element={<Fornecedores />} />
        </Route>

        <Route path="/obras/:id" element={<ProtectedRoute roles={["OBRAS_ADMIN", "OBRAS_USUARIO"]}><AppShell /></ProtectedRoute>}>
          <Route path="dashboard" element={<ObraDashboard />} />
          <Route path="etapas" element={<Etapas />} />
          <Route path="financeiro" element={<Financeiro />} />
          <Route path="compras" element={<Compras />} />
          <Route path="gantt" element={<GanttPage />} />
        </Route>

        <Route path="/design-preview" element={<DesignPreview />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
