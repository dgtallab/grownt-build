import { type ReactNode } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  DollarSign,
  ShoppingCart,
  Calendar,
  Users,
  LogOut,
  Menu,
  HardHat,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  matchPrefix?: string;
}

function getNavItems(obraId: string | undefined): NavItem[] {
  if (!obraId) return [];
  return [
    { label: "Dashboard", icon: LayoutDashboard, path: `/obras/${obraId}/dashboard`, matchPrefix: "dashboard" },
    { label: "Etapas", icon: Layers, path: `/obras/${obraId}/etapas`, matchPrefix: "etapas" },
    { label: "Financeiro", icon: DollarSign, path: `/obras/${obraId}/financeiro`, matchPrefix: "financeiro" },
    { label: "Compras", icon: ShoppingCart, path: `/obras/${obraId}/compras`, matchPrefix: "compras" },
    { label: "Gantt", icon: Calendar, path: `/obras/${obraId}/gantt`, matchPrefix: "gantt" },
    { label: "Fornecedores", icon: Users, path: `/fornecedores` },
  ];
}

function DesktopSidebar({ obraId }: { obraId: string | undefined }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { userName, logout } = useAuth();
  const navItems = getNavItems(obraId);

  return (
    <aside className="hidden lg:flex flex-col w-[280px] min-h-[100dvh] bg-grownt-navy text-white fixed left-0 top-0 z-40">
      <div className="p-6 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/10">
          <HardHat className="h-5 w-5 text-grownt-orange" />
        </div>
        <span className="font-bold text-lg tracking-tight">Grownt Build</span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const active = item.matchPrefix
            ? location.pathname.includes(item.matchPrefix)
            : location.pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "text-white bg-white/10"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{userName ?? "Usuario"}</p>
          </div>
          <button
            onClick={() => logout()}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function BottomNav({ obraId }: { obraId: string | undefined }) {
  const navigate = useNavigate();
  const location = useLocation();

  const items: NavItem[] = obraId
    ? [
        { label: "Dashboard", icon: LayoutDashboard, path: `/obras/${obraId}/dashboard`, matchPrefix: "dashboard" },
        { label: "Etapas", icon: Layers, path: `/obras/${obraId}/etapas`, matchPrefix: "etapas" },
        { label: "Financeiro", icon: DollarSign, path: `/obras/${obraId}/financeiro`, matchPrefix: "financeiro" },
        { label: "Compras", icon: ShoppingCart, path: `/obras/${obraId}/compras`, matchPrefix: "compras" },
        { label: "Menu", icon: Menu, path: `/obras/${obraId}/dashboard`, matchPrefix: "__none__" },
      ]
    : [];

  if (items.length === 0) return null;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass-solid border-t border-grownt-silver/30 safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {items.map((item) => {
          const active = item.matchPrefix !== "__none__" && location.pathname.includes(item.matchPrefix!);
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
                active ? "text-grownt-orange" : "text-grownt-slate"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-[100dvh] bg-grownt-sand">
      <DesktopSidebar obraId={id} />
      <div className="lg:ml-[280px] min-h-[100dvh] pb-20 lg:pb-0">
        {children}
      </div>
      <BottomNav obraId={id} />
    </div>
  );
}
