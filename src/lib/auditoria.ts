import {
  criticidadeLabel,
  formatarData,
  formatarDia,
  papelLabel,
  resultadoLabel,
  rotuloTipoDecisao,
  situacaoModeloLabel,
} from "@/lib/ativos"
import { PERGUNTAS } from "@/lib/questionario"
import { nomeDoModelo } from "@/services/opcoes"
import type { LogAuditoria, ModeloFundacional } from "@/types"

/** Tabelas auditadas pela API, com o nome que a pessoa conhece das telas. */
export const tabelaLabel: Record<string, string> = {
  ativo: "Ativo",
  papel_ativo: "Papel no ativo",
  contextualizacao_avaliacao: "Questionário",
  motor_enquadramento: "Trilha de governança",
  decisao: "Decisão",
  pessoa: "Pessoa",
  dominio: "Domínio",
  catalogo_modelo_fundacional: "Modelo fundacional",
  catalogo_tecnologia: "Tecnologia",
}

export const opcoesTabela = Object.entries(tabelaLabel).map(([value, label]) => ({ value, label }))

export const operacaoDe = (log: LogAuditoria) =>
  !log.valor_antigo ? "Criação" : !log.valor_novo ? "Remoção" : "Alteração"

/** Nome do registro afetado, com o que houver no próprio log. */
export function nomeDoRegistro(log: LogAuditoria) {
  if (log.ativo) return log.ativo.nome
  const v = log.valor_novo ?? log.valor_antigo ?? {}
  if (log.tabela_afetada === "catalogo_modelo_fundacional") {
    return nomeDoModelo(v as unknown as ModeloFundacional)
  }
  const nome = v.nome ?? v.nome_tec
  return typeof nome === "string" ? nome : "ativo_id" in v ? "Ativo removido" : "—"
}

const semHora = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

/** "Hoje", "Ontem" ou a data por extenso, no fuso de quem consulta. */
export function diaDoRegistro(log: LogAuditoria) {
  const data = new Date(log.data_alteracao)
  // Arredonda porque um dia de mudança de horário não tem 24 horas.
  const dias = Math.round((semHora(new Date()) - semHora(data)) / 86_400_000)
  if (dias === 0) return "Hoje"
  if (dias === 1) return "Ontem"
  return data.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export const horaDoRegistro = (log: LogAuditoria) =>
  new Date(log.data_alteracao).toLocaleTimeString("pt-BR", { timeStyle: "short" })

const campoLabel: Record<string, string> = {
  nome: "Nome",
  tipo_componente: "Tipo de componente",
  descricao: "Descrição",
  objetivo: "Objetivo",
  dominio_id: "Domínio",
  situacao: "Situação",
  criticidade: "Criticidade",
  usa_cloud: "Usa cloud",
  ativo_id: "Ativo",
  pessoa_id: "Pessoa",
  tipo_papel: "Papel",
  trilha_governanca: "Trilha",
  explicacao_enquadramento: "Explicação",
  tipo_decisao: "Tipo de decisão",
  resultado_decisao: "Resultado",
  justificativa: "Justificativa",
  responsavel_id: "Responsável",
  owner_id: "Owner do domínio",
  email: "E-mail",
  area: "Área",
  papel_sistema: "Perfil no sistema",
  ativo: "Conta ativa",
  fornecedor: "Fornecedor",
  modelo: "Modelo",
  versao_variante: "Versão ou variante",
  restricoes_uso: "Restrições de uso",
  inicio_vigencia: "Início da vigência",
  proxima_revisao: "Próxima revisão",
  nome_tec: "Nome",
  modelo_fundacional: "Modelo fundacional",
  ...Object.fromEntries(PERGUNTAS.map((p) => [p.chave, p.texto])),
}

// Identificadores e datas de controle: não ajudam a entender a mudança.
const OCULTOS = new Set([
  "id",
  "created_at",
  "updated_at",
  "data",
  "data_criacao",
  "data_calculo",
  "pessoa",
  "origens",
  "ultimo_login",
])

/** Campos que guardam o id de outro registro, e de qual tipo. */
export const referencias: Record<string, "pessoa" | "dominio" | "ativo"> = {
  dominio_id: "dominio",
  pessoa_id: "pessoa",
  responsavel_id: "pessoa",
  owner_id: "pessoa",
  ativo_id: "ativo",
}

const valorLabel: Record<string, Record<string, string>> = {
  criticidade: criticidadeLabel,
  tipo_papel: papelLabel,
  resultado_decisao: resultadoLabel,
  papel_sistema: { Usuario: "Usuário" },
  // Vale para ativo e modelo: os nomes em comum são iguais.
  situacao: situacaoModeloLabel,
}

export function textoDoValor(campo: string, valor: unknown): string {
  if (valor === null || valor === undefined || valor === "") return "—"
  if (typeof valor === "boolean") return valor ? "Sim" : "Não"
  if (typeof valor === "object") {
    return "modelo" in valor
      ? nomeDoModelo(valor as ModeloFundacional)
      : JSON.stringify(valor, null, 1)
  }
  const texto = String(valor)
  if (campo === "tipo_decisao") return rotuloTipoDecisao(texto)
  if (campo === "inicio_vigencia" || campo === "proxima_revisao") return formatarDia(texto)
  if (/^\d{4}-\d{2}-\d{2}T/.test(texto)) return formatarData(texto)
  return valorLabel[campo]?.[texto] ?? texto
}

/** As respostas do questionário viram campos próprios, para comparar uma a uma. */
const achatar = (valor: Record<string, unknown> | null): Record<string, unknown> => {
  const { respostas, ...resto } = valor ?? {}
  return { ...resto, ...(respostas as Record<string, unknown> | undefined) }
}

export interface Mudanca {
  campo: string
  rotulo: string
  antes: unknown
  depois: unknown
}

/** Campos alterados; na criação e na remoção, todos os que tinham valor. */
export function mudancasDe(log: LogAuditoria): Mudanca[] {
  const antes = achatar(log.valor_antigo)
  const depois = achatar(log.valor_novo)
  return [...new Set([...Object.keys(antes), ...Object.keys(depois)])]
    .filter((campo) => !OCULTOS.has(campo))
    .map((campo) => ({
      campo,
      rotulo: campoLabel[campo] ?? campo.replaceAll("_", " "),
      antes: antes[campo] ?? null,
      depois: depois[campo] ?? null,
    }))
    .filter((m) => JSON.stringify(m.antes) !== JSON.stringify(m.depois))
}
