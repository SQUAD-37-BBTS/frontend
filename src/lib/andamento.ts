import type { Pendencia, SituacaoAtivo } from "@/types"

/**
 * O que um ativo precisa para ser inventariado, na ordem em que costuma ser
 * resolvido. São as três pendências que a API conta em GET /dashboard.
 */
export const PASSOS = [
  { chave: "owner", nome: "Owner", falta: "Falta o Owner" },
  { chave: "questionario", nome: "Questionário", falta: "Falta o questionário" },
  { chave: "decisao", nome: "Decisão", falta: "Falta a decisão" },
] as const

export type ChavePasso = (typeof PASSOS)[number]["chave"]

/** Abas do detalhe do ativo, no parâmetro `?aba=`. */
export type Aba = "geral" | "papeis" | "questionario" | "decisoes"

/** Aba em que cada passo é resolvido. */
export const ABA_DO_PASSO = {
  owner: "papeis",
  questionario: "questionario",
  decisao: "decisoes",
} as const satisfies Record<ChavePasso, Aba>

interface AtivoComPendencias {
  situacao: SituacaoAtivo
  pendencias: Pendencia[]
}

/** Cada passo com o que já foi resolvido, e o primeiro que falta. */
export function andamentoDe({ situacao, pendencias }: AtivoComPendencias) {
  const feito: Record<ChavePasso, boolean> = {
    owner: !pendencias.includes("sem_owner"),
    questionario: !pendencias.includes("sem_questionario"),
    decisao: situacao === "Inventariado",
  }
  return {
    feito,
    acesas: PASSOS.map((p) => feito[p.chave]),
    proximo: PASSOS.find((p) => !feito[p.chave]) ?? null,
  }
}
