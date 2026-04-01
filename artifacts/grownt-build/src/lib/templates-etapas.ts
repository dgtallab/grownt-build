import { StatusEtapa } from "@/lib/types";

interface TemplateEtapa {
  codigo_eap: string;
  nome: string;
  peso: number;
  children?: TemplateEtapa[];
}

export interface FlatTemplateEtapa {
  codigo_eap: string;
  nome: string;
  peso: number;
  parentCodigo: string | null;
  ordem: number;
}

const TEMPLATE_VERTICAL: TemplateEtapa[] = [
  {
    codigo_eap: "1.0", nome: "Servicos Preliminares", peso: 3,
    children: [
      { codigo_eap: "1.1", nome: "Canteiro", peso: 2 },
      { codigo_eap: "1.2", nome: "Demolicoes", peso: 1 },
    ],
  },
  {
    codigo_eap: "2.0", nome: "Fundacao", peso: 12,
    children: [
      { codigo_eap: "2.1", nome: "Sondagem", peso: 3 },
      { codigo_eap: "2.2", nome: "Estacas", peso: 5 },
      { codigo_eap: "2.3", nome: "Blocos", peso: 4 },
    ],
  },
  {
    codigo_eap: "3.0", nome: "Estrutura", peso: 25,
    children: [
      { codigo_eap: "3.1", nome: "Formas", peso: 8 },
      { codigo_eap: "3.2", nome: "Armacao", peso: 8 },
      { codigo_eap: "3.3", nome: "Concretagem", peso: 9 },
    ],
  },
  { codigo_eap: "4.0", nome: "Alvenaria", peso: 8 },
  { codigo_eap: "5.0", nome: "Hidrossanitarias", peso: 7 },
  { codigo_eap: "6.0", nome: "Eletricas", peso: 7 },
  { codigo_eap: "7.0", nome: "Impermeabilizacao", peso: 3 },
  {
    codigo_eap: "8.0", nome: "Revestimento", peso: 10,
    children: [
      { codigo_eap: "8.1", nome: "Chapisco", peso: 4 },
      { codigo_eap: "8.2", nome: "Reboco", peso: 3 },
      { codigo_eap: "8.3", nome: "Ceramica", peso: 3 },
    ],
  },
  { codigo_eap: "9.0", nome: "Esquadrias", peso: 4 },
  { codigo_eap: "10.0", nome: "Pintura", peso: 5 },
  { codigo_eap: "11.0", nome: "Cobertura", peso: 4 },
  { codigo_eap: "12.0", nome: "Piso", peso: 3 },
  { codigo_eap: "13.0", nome: "Loucas/Metais", peso: 2 },
  { codigo_eap: "14.0", nome: "Elevador", peso: 3 },
  { codigo_eap: "15.0", nome: "Sistemas", peso: 2 },
  { codigo_eap: "16.0", nome: "Limpeza", peso: 1 },
  { codigo_eap: "17.0", nome: "Habite-se", peso: 1 },
];

const TEMPLATE_HORIZONTAL: TemplateEtapa[] = [
  {
    codigo_eap: "1.0", nome: "Preliminares", peso: 4,
    children: [
      { codigo_eap: "1.1", nome: "Topografia", peso: 2 },
      { codigo_eap: "1.2", nome: "Canteiro", peso: 2 },
    ],
  },
  {
    codigo_eap: "2.0", nome: "Terraplenagem", peso: 12,
    children: [
      { codigo_eap: "2.1", nome: "Corte/Aterro", peso: 8 },
      { codigo_eap: "2.2", nome: "Compactacao", peso: 4 },
    ],
  },
  {
    codigo_eap: "3.0", nome: "Drenagem", peso: 10,
    children: [
      { codigo_eap: "3.1", nome: "Galerias", peso: 6 },
      { codigo_eap: "3.2", nome: "Bocas de Lobo", peso: 4 },
    ],
  },
  {
    codigo_eap: "4.0", nome: "Rede de Agua", peso: 8,
    children: [
      { codigo_eap: "4.1", nome: "Distribuicao", peso: 5 },
      { codigo_eap: "4.2", nome: "Reservatorios", peso: 3 },
    ],
  },
  {
    codigo_eap: "5.0", nome: "Rede de Esgoto", peso: 8,
    children: [
      { codigo_eap: "5.1", nome: "Coletora", peso: 5 },
      { codigo_eap: "5.2", nome: "ETE", peso: 3 },
    ],
  },
  {
    codigo_eap: "6.0", nome: "Rede Eletrica", peso: 10,
    children: [
      { codigo_eap: "6.1", nome: "Postes", peso: 6 },
      { codigo_eap: "6.2", nome: "Iluminacao", peso: 2 },
      { codigo_eap: "6.3", nome: "Subestacao", peso: 2 },
    ],
  },
  {
    codigo_eap: "7.0", nome: "Pavimentacao", peso: 18,
    children: [
      { codigo_eap: "7.1", nome: "Sub-base", peso: 6 },
      { codigo_eap: "7.2", nome: "Asfalto", peso: 8 },
      { codigo_eap: "7.3", nome: "Meio-fio", peso: 4 },
    ],
  },
  {
    codigo_eap: "8.0", nome: "Areas Comuns", peso: 10,
    children: [
      { codigo_eap: "8.1", nome: "Portaria", peso: 3 },
      { codigo_eap: "8.2", nome: "Lazer", peso: 4 },
      { codigo_eap: "8.3", nome: "Paisagismo", peso: 3 },
    ],
  },
  { codigo_eap: "9.0", nome: "Sinalizacao", peso: 5 },
  { codigo_eap: "10.0", nome: "Documentacao", peso: 5 },
];

function flattenTemplate(template: TemplateEtapa[]): FlatTemplateEtapa[] {
  const result: FlatTemplateEtapa[] = [];
  let ordem = 1;

  for (const item of template) {
    result.push({
      codigo_eap: item.codigo_eap,
      nome: item.nome,
      peso: item.peso,
      parentCodigo: null,
      ordem: ordem++,
    });
    if (item.children) {
      for (const child of item.children) {
        result.push({
          codigo_eap: child.codigo_eap,
          nome: child.nome,
          peso: child.peso,
          parentCodigo: item.codigo_eap,
          ordem: ordem++,
        });
      }
    }
  }

  return result;
}

export const templates = {
  vertical: {
    label: "Vertical Comercial",
    description: "Edificios, torres comerciais e residenciais verticais",
    data: flattenTemplate(TEMPLATE_VERTICAL),
  },
  horizontal: {
    label: "Horizontal Residencial",
    description: "Loteamentos, condominios horizontais e infraestrutura",
    data: flattenTemplate(TEMPLATE_HORIZONTAL),
  },
} as const;

export function buildInsertPayload(
  obraId: string,
  templateData: FlatTemplateEtapa[],
  insertedIds: Map<string, string>
) {
  return templateData.map((item) => ({
    obra_id: obraId,
    etapa_pai_id: item.parentCodigo ? (insertedIds.get(item.parentCodigo) ?? null) : null,
    codigo_eap: item.codigo_eap,
    nome: item.nome,
    peso: item.peso,
    custo_planejado: 0,
    ordem: item.ordem,
    status: StatusEtapa.NAO_INICIADA,
    unidade: null,
    quantidade: null,
    responsavel_id: null,
    descricao: null,
    data_inicio_prevista: null,
    data_fim_prevista: null,
    data_inicio_real: null,
    data_fim_real: null,
  }));
}
