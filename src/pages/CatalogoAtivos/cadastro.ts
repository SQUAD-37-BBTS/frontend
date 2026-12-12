import type { EdicaoAtivo } from "@/services/ativosService"
import type { Criticidade } from "@/types"

/** Cadastro do ativo como está na tela: campo vazio é texto vazio. */
export interface ValoresAtivo {
  nome: string
  tipo_componente: string
  dominio_id: string
  descricao: string
  objetivo: string
  criticidade: string
  usa_cloud: string
}

/** Falta de dado obrigatório, ou null se dá para enviar. */
export const faltaNoCadastro = (v: ValoresAtivo) =>
  v.nome.trim() && v.tipo_componente && v.dominio_id
    ? null
    : "Informe nome, tipo e domínio para continuar."

/** Formato da API: textos sem sobras e `null` no que ficou vazio. */
export const paraApi = (v: ValoresAtivo): EdicaoAtivo => ({
  nome: v.nome.trim(),
  tipo_componente: v.tipo_componente,
  dominio_id: v.dominio_id,
  descricao: v.descricao.trim() || null,
  objetivo: v.objetivo.trim() || null,
  criticidade: (v.criticidade || null) as Criticidade | null,
  usa_cloud: v.usa_cloud === "Sim",
})
