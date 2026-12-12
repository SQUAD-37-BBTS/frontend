import {
  buscarDominio,
  buscarModelo,
  buscarPessoa,
  listarDominios,
  listarModelos,
  listarPessoas,
} from "./adminService"
import type { DominioCompleto, ModeloFundacional, Pagina, Pessoa } from "@/types"

export interface OpcaoBusca<T = unknown> {
  value: string
  label: string
  dados: T
}

/** De onde um campo com busca tira as opções e o nome de um valor já escolhido. */
export interface FonteDeOpcoes<T> {
  buscar: (termo: string, signal: AbortSignal) => Promise<Pagina<OpcaoBusca<T>>>
  obter: (id: string) => Promise<OpcaoBusca<T>>
}

const POR_BUSCA = 20

function fonte<T>(
  paraOpcao: (item: T) => OpcaoBusca<T>,
  listar: (f: { busca?: string; limite: number }, s: AbortSignal) => Promise<Pagina<T>>,
  buscarPorId: (id: string) => Promise<T>,
): FonteDeOpcoes<T> {
  return {
    buscar: async (termo, signal) => {
      const r = await listar({ busca: termo || undefined, limite: POR_BUSCA }, signal)
      return { ...r, dados: r.dados.map(paraOpcao) }
    },
    obter: (id) => buscarPorId(id).then(paraOpcao),
  }
}

const opcaoPessoa = (p: Pessoa) => ({ value: p.id, label: `${p.nome} (${p.email})`, dados: p })

export const nomeDoModelo = (m: Pick<ModeloFundacional, "fornecedor" | "modelo" | "versao_variante">) =>
  [m.fornecedor, m.modelo, m.versao_variante].filter(Boolean).join(" ")

/** Pessoas que podem receber papéis (desativadas ficam de fora). */
export const fontePessoasAtivas = fonte<Pessoa>(
  opcaoPessoa,
  (f, s) => listarPessoas({ ...f, ativo: true }, s),
  buscarPessoa,
)

/** Todas as pessoas, para filtrar histórico. */
export const fontePessoas = fonte<Pessoa>(opcaoPessoa, listarPessoas, buscarPessoa)

export const fonteDominios = fonte<DominioCompleto>(
  (d) => ({ value: d.id, label: d.nome, dados: d }),
  listarDominios,
  buscarDominio,
)

export const fonteModelos = fonte<ModeloFundacional>(
  (m) => ({ value: m.id, label: nomeDoModelo(m), dados: m }),
  listarModelos,
  buscarModelo,
)
