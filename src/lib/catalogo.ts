import type { FiltrosAtivos } from "@/services/ativosService"
import type { ResumoDashboard } from "@/types"

/** Parâmetros do endereço, iguais aos de GET /ativos. */
export const FILTROS_CATALOGO = [
  "dominio_id",
  "situacao",
  "criticidade",
  "usa_cloud",
  "trilha",
  "pessoa_id",
  "tipo_papel",
  "sem_owner",
  "sem_questionario",
] as const

export type FiltroCatalogo = (typeof FILTROS_CATALOGO)[number]
/** Filtros como estão no endereço: sempre texto. */
export type FiltrosDoEndereco = Partial<Record<FiltroCatalogo, string>>

/** Endereço do catálogo com filtros aplicados (os mesmos nomes da API). */
export function linkCatalogo(filtros: FiltrosAtivos = {}) {
  const params = new URLSearchParams()
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== "") params.set(nome, String(valor))
  }
  const consulta = params.toString()
  return `/catalogo-ativos${consulta ? `?${consulta}` : ""}`
}

/** Pendências com itens, cada uma com o endereço da lista que ela conta. */
export function listarPendencias({ pendencias }: ResumoDashboard, dominio_id?: string) {
  return [
    {
      rotulo: "Ativos sem Owner",
      total: pendencias.sem_owner,
      to: linkCatalogo({ dominio_id, sem_owner: true }),
    },
    {
      rotulo: "Aguardando decisão",
      total: pendencias.aguardando_decisao,
      to: linkCatalogo({ dominio_id, situacao: "Rascunho" }),
    },
    {
      rotulo: "Questionário incompleto",
      total: pendencias.sem_questionario,
      to: linkCatalogo({ dominio_id, sem_questionario: true }),
    },
  ].filter((p) => p.total > 0)
}
