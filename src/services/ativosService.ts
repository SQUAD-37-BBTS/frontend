import { isAxiosError } from "axios"
import { api } from "./api"
import { endpoints } from "./endpoints"
import type {
  Ativo,
  AtivoDetalhe,
  Contextualizacao,
  Criticidade,
  Decisao,
  Enquadramento,
  Pagina,
  RecomendacaoGovernanca,
  RespostaSugestaoIa,
  ResultadoDecisao,
  ResumoDashboard,
  SituacaoAtivo,
  TipoPapel,
} from "@/types"

export interface FiltrosAtivos {
  pagina?: number
  limite?: number
  busca?: string
  situacao?: SituacaoAtivo
  criticidade?: Criticidade
  dominio_id?: string
  pessoa_id?: string
  tipo_papel?: TipoPapel
  trilha?: string
  usa_cloud?: boolean
  sem_owner?: boolean
  sem_questionario?: true
}

export interface NovoAtivo {
  nome: string
  tipo_componente: string
  dominio_id: string
  descricao?: string
  objetivo?: string
  criticidade?: Criticidade
  usa_cloud?: boolean
}

/** Na edição, `null` apaga o valor de um campo opcional. */
export interface EdicaoAtivo {
  nome: string
  tipo_componente: string
  dominio_id: string
  descricao: string | null
  objetivo: string | null
  criticidade: Criticidade | null
  usa_cloud: boolean
}

export interface NovaDecisao {
  tipo_decisao: string
  resultado_decisao: ResultadoDecisao
  justificativa: string
}

export const listarAtivos = (filtros: FiltrosAtivos, signal?: AbortSignal) =>
  api
    .get<Pagina<Ativo>>(endpoints.ativos, { params: filtros, signal })
    .then((r) => r.data)

export const criarAtivo = (ativo: NovoAtivo) =>
  api.post<Ativo>(endpoints.ativos, ativo).then((r) => r.data)

export const editarAtivo = (id: string, ativo: EdicaoAtivo) =>
  api.patch<Ativo>(endpoints.ativoPorId(id), ativo).then((r) => r.data)

/** Definitivo: a API não permite reativar nem alterar um ativo descontinuado. */
export const descontinuarAtivo = (id: string) =>
  api.patch(endpoints.ativoPorId(id), { situacao: "Descontinuado" })

/** Só Admin, e só para ativos sem decisões registradas (409 caso contrário). */
export const excluirAtivo = (id: string) => api.delete(endpoints.ativoPorId(id))

export const adicionarPapel = (ativoId: string, pessoa_id: string, tipo_papel: TipoPapel) =>
  api.post(endpoints.papeisDoAtivo(ativoId), { pessoa_id, tipo_papel })

export const obterResumo = (dominio_id?: string, signal?: AbortSignal) =>
  api
    .get<ResumoDashboard>(endpoints.dashboard, { params: { dominio_id }, signal })
    .then((r) => r.data)

// ---------- Detalhe do ativo

export const buscarAtivo = (id: string, signal?: AbortSignal) =>
  api.get<AtivoDetalhe>(endpoints.ativoPorId(id), { signal }).then((r) => r.data)

export const removerPapel = (ativoId: string, papelId: string) =>
  api.delete(endpoints.papelDoAtivo(ativoId, papelId))

/** Ativo sem questionário ainda: a API responde 404, tratado como "vazio". */
export const buscarContextualizacao = (id: string) =>
  api
    .get<Contextualizacao>(endpoints.contextualizacao(id))
    .then((r) => r.data)
    .catch((e) => {
      if (isAxiosError(e) && e.response?.status === 404) return null
      throw e
    })

export const salvarContextualizacao = (id: string, respostas: Record<string, unknown>) =>
  api.put<Contextualizacao>(endpoints.contextualizacao(id), { respostas }).then((r) => r.data)

/** Trilha de governança, definida manualmente por um Admin. */
export const salvarEnquadramento = (
  id: string,
  dados: { trilha_governanca: string; explicacao_enquadramento: string },
) => api.put<Enquadramento>(endpoints.enquadramento(id), dados).then((r) => r.data)

export const listarDecisoes = (id: string, signal?: AbortSignal) =>
  api.get<Decisao[]>(endpoints.decisoes(id), { signal }).then((r) => r.data)

export const registrarDecisao = (id: string, decisao: NovaDecisao) =>
  api.post<Decisao>(endpoints.decisoes(id), decisao).then((r) => r.data)

/** A IA só sugere: nada é gravado até o usuário salvar o questionário. */
export const sugerirComIa = (id: string, signal?: AbortSignal) =>
  api.post<RespostaSugestaoIa>(endpoints.sugestaoIa(id), undefined, { signal }).then((r) => r.data)

export const buscarRecomendacao = (id: string) =>
  api.get<RecomendacaoGovernanca>(endpoints.recomendacao(id)).then((r) => r.data)

export const responderRecomendacao = (id: string, acao: "Aceitar" | "Rejeitar", justificativa: string) =>
  api.post<Decisao>(endpoints.recomendacao(id), { acao, justificativa }).then((r) => r.data)
