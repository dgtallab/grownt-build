type StatusType =
  | "em_andamento"
  | "concluida"
  | "atrasada"
  | "pendente"
  | "nao_iniciada"
  | "aprovada"
  | "recusada"
  | "rascunho"
  | "comprada";

const statusConfig: Record<StatusType, { label: string; classes: string }> = {
  em_andamento: {
    label: "Em Andamento",
    classes: "bg-grownt-ice/20 text-grownt-navy",
  },
  concluida: {
    label: "Concluida",
    classes: "bg-status-success/10 text-status-success",
  },
  atrasada: {
    label: "Atrasada",
    classes: "bg-status-danger/10 text-status-danger",
  },
  pendente: {
    label: "Pendente",
    classes: "bg-status-warning/10 text-status-warning",
  },
  nao_iniciada: {
    label: "Nao Iniciada",
    classes: "bg-grownt-silver/20 text-grownt-slate",
  },
  aprovada: {
    label: "Aprovada",
    classes: "bg-status-success/10 text-status-success",
  },
  recusada: {
    label: "Recusada",
    classes: "bg-status-danger/10 text-status-danger",
  },
  rascunho: {
    label: "Rascunho",
    classes: "bg-grownt-silver/20 text-grownt-slate",
  },
  comprada: {
    label: "Comprada",
    classes: "bg-grownt-ice/20 text-grownt-navy",
  },
};

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = statusConfig[status] ?? statusConfig.nao_iniciada;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${config.classes}`}
    >
      {label ?? config.label}
    </span>
  );
}

export type { StatusType };
