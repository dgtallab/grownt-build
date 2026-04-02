export enum RoleObra {
  ENGENHEIRO_RESPONSAVEL = "ENGENHEIRO_RESPONSAVEL",
  MESTRE_DE_OBRAS = "MESTRE_DE_OBRAS",
  ESTAGIARIO = "ESTAGIARIO",
  ADMINISTRATIVO = "ADMINISTRATIVO",
  DIRETOR = "DIRETOR",
  VISUALIZADOR = "VISUALIZADOR",
  FISCAL = "FISCAL",
}

export enum StatusObra {
  PLANEJAMENTO = "PLANEJAMENTO",
  EM_ANDAMENTO = "EM_ANDAMENTO",
  PARALISADA = "PARALISADA",
  CONCLUIDA = "CONCLUIDA",
}

export enum TipoObra {
  VERTICAL = "VERTICAL",
  HORIZONTAL = "HORIZONTAL",
}

export enum StatusEtapa {
  NAO_INICIADA = "NAO_INICIADA",
  EM_ANDAMENTO = "EM_ANDAMENTO",
  CONCLUIDA = "CONCLUIDA",
  ATRASADA = "ATRASADA",
}

export enum StatusSolicitacao {
  RASCUNHO = "RASCUNHO",
  PENDENTE_FINANCEIRO = "PENDENTE_FINANCEIRO",
  PENDENTE_GESTOR = "PENDENTE_GESTOR",
  APROVADA = "APROVADA",
  RECUSADA_FINANCEIRO = "RECUSADA_FINANCEIRO",
  RECUSADA_GESTOR = "RECUSADA_GESTOR",
  COMPRADA = "COMPRADA",
}

export enum Urgencia {
  NORMAL = "NORMAL",
  URGENTE = "URGENTE",
  EMERGENCIAL = "EMERGENCIAL",
}

export enum TipoLancamento {
  RECEITA = "RECEITA",
  DESPESA = "DESPESA",
}

export interface PerfilUsuario {
  id: string;
  keycloak_user_id: string;
  nome_exibicao: string;
  email: string;
  avatar_url: string | null;
  criado_em: string;
  atualizado_em: string;
}

export enum SubtipoObra {
  RESIDENCIAL = "RESIDENCIAL",
  COMERCIAL = "COMERCIAL",
  INDUSTRIAL = "INDUSTRIAL",
  INFRAESTRUTURA = "INFRAESTRUTURA",
  MISTO = "MISTO",
}

export interface Obra {
  id: string;
  nome: string;
  tipo: TipoObra;
  subtipo: SubtipoObra;
  status: StatusObra;
  endereco: string | null;
  cidade: string | null;
  estado: string | null;
  area_total_m2: number | null;
  num_unidades: number | null;
  num_pavimentos: number | null;
  cnpj_spe: string | null;
  engenheiro_responsavel_id: string | null;
  orcamento_total_planejado: number;
  data_inicio_prevista: string | null;
  data_fim_prevista: string | null;
  data_inicio_real: string | null;
  created_at: string;
  updated_at: string;
}

export interface ObraMembro {
  id: string;
  obra_id: string;
  perfil_usuario_id: string;
  keycloak_user_id: string;
  role: RoleObra;
  ativo: boolean;
  criado_em: string;
}

export enum TipoFornecedor {
  MATERIAL = "MATERIAL",
  SERVICO = "SERVICO",
  MAO_DE_OBRA = "MAO_DE_OBRA",
  MISTO = "MISTO",
}

export enum FormaPagamento {
  PIX = "PIX",
  BOLETO = "BOLETO",
  TRANSFERENCIA = "TRANSFERENCIA",
  CARTAO = "CARTAO",
  DINHEIRO = "DINHEIRO",
  CHEQUE = "CHEQUE",
}

export enum StatusPagamento {
  PENDENTE = "PENDENTE",
  PAGO = "PAGO",
  CANCELADO = "CANCELADO",
  ATRASADO = "ATRASADO",
}

export interface Fornecedor {
  id: string;
  obra_id: string;
  razao_social: string;
  nome_fantasia: string | null;
  cnpj: string | null;
  tipo: TipoFornecedor;
  telefone: string | null;
  email: string | null;
  endereco: string | null;
  banco: string | null;
  agencia: string | null;
  conta: string | null;
  chave_pix: string | null;
  observacoes: string | null;
  criado_por: string;
  criado_em: string;
}

export interface CategoriaDespesa {
  id: string;
  nome: string;
  codigo: string | null;
  tipo_categoria: string | null;
  criado_em: string;
}

export interface Etapa {
  id: string;
  obra_id: string;
  etapa_pai_id: string | null;
  codigo_eap: string | null;
  nome: string;
  descricao: string | null;
  ordem: number;
  peso: number;
  custo_planejado: number;
  unidade: string | null;
  quantidade: number | null;
  responsavel_id: string | null;
  status: StatusEtapa;
  data_inicio_prevista: string | null;
  data_fim_prevista: string | null;
  data_inicio_real: string | null;
  data_fim_real: string | null;
  criado_em: string;
  atualizado_em: string;
}

export interface AvancoFisico {
  id: string;
  etapa_id: string;
  percentual: number;
  data_registro: string;
  observacao: string | null;
  registrado_por: string;
  criado_em: string;
}

export interface AvancoFoto {
  id: string;
  avanco_id: string;
  url: string;
  legenda: string | null;
  criado_em: string;
}

export interface LancamentoFinanceiro {
  id: string;
  obra_id: string;
  etapa_id: string | null;
  tipo: TipoLancamento;
  categoria_despesa_id: string | null;
  fornecedor_id: string | null;
  descricao: string;
  valor_bruto: number;
  desconto: number;
  valor: number;
  data_competencia: string;
  data_pagamento: string | null;
  forma_pagamento: FormaPagamento | null;
  status_pagamento: StatusPagamento;
  nota_fiscal: string | null;
  lancamento_origem_id: string | null;
  registrado_por: string;
  criado_em: string;
  atualizado_em: string;
}

export interface SolicitacaoCompra {
  id: string;
  obra_id: string;
  codigo: string | null;
  etapa_id: string | null;
  titulo: string;
  justificativa: string | null;
  urgencia: Urgencia;
  status: StatusSolicitacao;
  valor_total: number;
  observacao: string | null;
  parecer_financeiro: string | null;
  parecer_gestor: string | null;
  criado_por: string;
  aprovado_financeiro_por: string | null;
  aprovado_gestor_por: string | null;
  criado_em: string;
  atualizado_em: string;
}

export interface ItemSolicitacao {
  id: string;
  solicitacao_id: string;
  descricao: string;
  unidade: string;
  quantidade: number;
  valor_estimado: number | null;
  criado_em: string;
}

export interface ResumoObra {
  id: string;
  nome: string;
  tipo: TipoObra;
  status: StatusObra;
  endereco: string | null;
  cidade: string | null;
  estado: string | null;
  orcamento_total_planejado: number | null;
  percentual_fisico: number | null;
  percentual_financeiro: number | null;
  desvio: number | null;
  total_gasto: number | null;
  engenheiro_responsavel: string | null;
}

export interface DetalheEtapa {
  id: string;
  obra_id: string;
  codigo_eap: string | null;
  nome: string;
  ordem: number;
  peso: number;
  status: StatusEtapa;
  custo_planejado: number;
  custo_realizado: number;
  percentual_fisico: number;
  desvio_valor: number;
  desvio_percentual: number;
  sub_etapas: DetalheEtapa[];
}

export interface AvancoTimeline {
  id: string;
  etapa_id: string;
  etapa_nome: string;
  percentual: number;
  data_registro: string;
  observacao: string | null;
  registrado_por_nome: string;
  foto_url: string | null;
}
