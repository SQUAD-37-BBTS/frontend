import type {
  Criticidade,
  ResultadoDecisao,
  SituacaoAtivo,
  SituacaoModelo,
  TipoPapel,
} from "@/types"

/** Variantes de `Badge` por significado. O azul dos botões fica só para ações. */
type Tom = "sucesso" | "atencao" | "perigo" | "info" | "neutro" | "outline"

export const situacaoVariant: Record<SituacaoAtivo, Tom> = {
  Inventariado: "sucesso",
  Rascunho: "neutro",
  Descontinuado: "outline",
}

export const criticidadeVariant: Record<Criticidade, Tom> = {
  Baixa: "neutro",
  Media: "info",
  Alta: "atencao",
  Critica: "perigo",
}

export const criticidadeLabel: Record<Criticidade, string> = {
  Baixa: "Baixa",
  Media: "Média",
  Alta: "Alta",
  Critica: "Crítica",
}

export const opcoesCriticidade = (Object.keys(criticidadeLabel) as Criticidade[]).map((c) => ({
  value: c,
  label: criticidadeLabel[c],
}))

export const opcoesSituacao = (Object.keys(situacaoVariant) as SituacaoAtivo[]).map((s) => ({
  value: s,
  label: s,
}))

export const tiposComponente = [
  "Painel / Dashboard",
  "Modelo de ML",
  "LLM / API",
  "Agente",
  "Serviço de dados",
  "Automação",
]

/** Trilhas usadas hoje. A regra que as calcula pelo questionário ainda não foi definida. */
export const trilhas = ["Simplificada", "Assistida", "Orquestrada"]

export const papelLabel: Record<TipoPapel, string> = {
  Owner: "Owner",
  Steward: "Steward",
  Responsavel_Tecnico: "Responsável Técnico",
  Consumidor: "Consumidor",
}

export const papelDescricao: Record<TipoPapel, string> = {
  Owner: "Responde pelo ativo: gerencia papéis e registra decisões.",
  Steward: "Cuida da qualidade e do uso correto dos dados do ativo.",
  Responsavel_Tecnico: "Mantém o ativo: edita o cadastro e responde o questionário.",
  Consumidor: "Usa o ativo, sem permissão para alterá-lo.",
}

export const opcoesPapel = (Object.keys(papelLabel) as TipoPapel[]).map((p) => ({
  value: p,
  label: papelLabel[p],
}))

export const resultadoLabel: Record<ResultadoDecisao, string> = {
  Aprovado: "Aprovado",
  Rejeitado: "Rejeitado",
  Risco_Aceito: "Risco aceito",
  Adequacao_Solicitada: "Adequação solicitada",
}

export const resultadoVariant: Record<ResultadoDecisao, Tom> = {
  Aprovado: "sucesso",
  Rejeitado: "perigo",
  Risco_Aceito: "atencao",
  Adequacao_Solicitada: "info",
}

export const situacaoModeloLabel: Record<SituacaoModelo, string> = {
  Homologado: "Homologado",
  Em_Avaliacao: "Em avaliação",
  Restrito: "Restrito",
  Descontinuado: "Descontinuado",
}

export const situacaoModeloVariant: Record<SituacaoModelo, Tom> = {
  Homologado: "sucesso",
  Em_Avaliacao: "info",
  Restrito: "atencao",
  Descontinuado: "outline",
}

export const opcoesSituacaoModelo = (Object.keys(situacaoModeloLabel) as SituacaoModelo[]).map(
  (s) => ({ value: s, label: situacaoModeloLabel[s] }),
)

export const tiposDecisao = [
  { value: "Aprovacao_Inicial", label: "Aprovação inicial" },
  { value: "Reavaliacao", label: "Reavaliação" },
  { value: "Aceite_Risco", label: "Aceite de risco" },
]

// Gravados ao responder uma recomendação de governança; não são escolhidos à mão.
const tiposRecomendacao: Record<string, string> = {
  Recomendacao_Aceita: "Recomendação aceita",
  Recomendacao_Rejeitada: "Recomendação rejeitada",
}

export const rotuloTipoDecisao = (valor: string) =>
  tiposDecisao.find((t) => t.value === valor)?.label ??
  tiposRecomendacao[valor] ??
  valor.replaceAll("_", " ")

export const formatarData = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })

/** Datas sem hora chegam como meia-noite UTC: formatar no fuso local voltaria um dia. */
export const formatarDia = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "—"
