import { type ReactNode } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  DollarSign,
  ShoppingCart,
  Calendar,
  Users,
  LogOut,
  Menu,
  Building2,
  Settings,
  Home,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  matchPrefix?: string;
  section?: "obra" | "admin";
}

function getNavItems(obraId: string | undefined): NavItem[] {
  const obraItems: NavItem[] = obraId
    ? [
        { label: "Dashboard", icon: LayoutDashboard, path: `/obras/${obraId}/dashboard`, matchPrefix: "/dashboard", section: "obra" },
        { label: "Etapas", icon: Layers, path: `/obras/${obraId}/etapas`, matchPrefix: "/etapas", section: "obra" },
        { label: "Financeiro", icon: DollarSign, path: `/obras/${obraId}/financeiro`, matchPrefix: "/financeiro", section: "obra" },
        { label: "Compras", icon: ShoppingCart, path: `/obras/${obraId}/compras`, matchPrefix: "/compras", section: "obra" },
        { label: "Gantt", icon: Calendar, path: `/obras/${obraId}/gantt`, matchPrefix: "/gantt", section: "obra" },
      ]
    : [];

  const adminItems: NavItem[] = [
    { label: "Minhas Obras", icon: Home, path: "/obras", matchPrefix: "__exact__/obras", section: "admin" },
    { label: "Fornecedores", icon: Users, path: "/fornecedores", matchPrefix: "__exact__/fornecedores", section: "admin" },
  ];

  return [...obraItems, ...adminItems];
}

function isActive(item: NavItem, pathname: string): boolean {
  if (item.matchPrefix?.startsWith("__exact__")) {
    return pathname === item.matchPrefix.replace("__exact__", "");
  }
  if (item.matchPrefix) {
    return pathname.includes(item.matchPrefix);
  }
  return pathname === item.path;
}

function DesktopSidebar({ obraId }: { obraId: string | undefined }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { userName, logout } = useAuth();
  const navItems = getNavItems(obraId);
  const obraItems = navItems.filter((i) => i.section === "obra");
  const adminItems = navItems.filter((i) => i.section === "admin");

  return (
    <aside className="hidden lg:flex flex-col w-[260px] min-h-[100dvh] bg-grownt-navy text-white fixed left-0 top-0 z-40">
      <div className="p-5 flex items-center gap-3 border-b border-white/10">
        <img
          src={`${import.meta.env.BASE_URL}assets/logo-grownt.png`}
          alt="Grownt"
          className="h-7"
        />
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {obraItems.length > 0 && (
          <>
            <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">
              Obra
            </p>
            {obraItems.map((item) => {
              const active = isActive(item, location.pathname);
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "text-white bg-white/15"
                      : "text-white/60 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
            <div className="my-3 border-t border-white/10" />
          </>
        )}

        <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">
          Geral
        </p>
        {adminItems.map((item) => {
          const active = isActive(item, location.pathname);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "text-white bg-white/15"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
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

function MobileHeader({ obraId }: { obraId: string | undefined }) {
  const { userName, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="lg:hidden sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="Grownt" className="h-8" />
          <img src={`${import.meta.env.BASE_URL}assets/logo-grownt.png`} alt="Grownt" className="h-6 hidden sm:block" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:inline">{userName}</span>
          <button
            onClick={() => logout()}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

function BottomNav({ obraId }: { obraId: string | undefined }) {
  const navigate = useNavigate();
  const location = useLocation();

  const items: NavItem[] = obraId
    ? [
        { label: "Dashboard", icon: LayoutDashboard, path: `/obras/${obraId}/dashboard`, matchPrefix: "/dashboard" },
        { label: "Etapas", icon: Layers, path: `/obras/${obraId}/etapas`, matchPrefix: "/etapas" },
        { label: "Financeiro", icon: DollarSign, path: `/obras/${obraId}/financeiro`, matchPrefix: "/financeiro" },
        { label: "Compras", icon: ShoppingCart, path: `/obras/${obraId}/compras`, matchPrefix: "/compras" },
        { label: "Obras", icon: Home, path: "/obras", matchPrefix: "__exact__/obras" },
      ]
    : [
        { label: "Obras", icon: Home, path: "/obras", matchPrefix: "__exact__/obras" },
        { label: "Fornecedores", icon: Users, path: "/fornecedores", matchPrefix: "__exact__/fornecedores" },
      ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass-solid border-t border-grownt-silver/30 safe-area-bottom bg-background">
      <div className="flex items-center justify-around h-16 px-2">
        {items.map((item) => {
          const active = isActive(item, location.pathname);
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

export default function AppShell({ children }: { children?: ReactNode }) {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-[100dvh] bg-grownt-sand">
      <DesktopSidebar obraId={id} />
      <MobileHeader obraId={id} />
      <div className="lg:ml-[260px] min-h-[100dvh] pb-20 lg:pb-0">
        {children ?? <Outlet />}
      </div>
      <BottomNav obraId={id} />
    </div>
  );
}
