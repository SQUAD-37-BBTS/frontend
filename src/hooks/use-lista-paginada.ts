import { useCallback, useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router"
import { mensagemDeErroApi } from "@/services/erros"
import type { Pagina } from "@/types"

type Consulta<F extends string> = {
  pagina: number
  limite: number
  busca?: string
} & Partial<Record<F, string>>

interface Opcoes<F extends string> {
  limite?: number
  /** Filtros guardados no endereço, com o mesmo nome do parâmetro da API. */
  filtros?: readonly F[]
}

const SEM_FILTROS: readonly never[] = []

/**
 * Lista paginada com busca no servidor (debounce de 300 ms).
 * Busca, filtros e página ficam no endereço: voltar de um registro mantém a
 * consulta, e o link pode ser compartilhado.
 * `buscar` e `filtros` devem ser estáveis (definidos fora do componente).
 */
export function useListaPaginada<T, F extends string = never>(
  buscar: (consulta: Consulta<F>, signal: AbortSignal) => Promise<Pagina<T>>,
  acao: string,
  { limite = 20, filtros: nomes = SEM_FILTROS }: Opcoes<F> = {},
) {
  const [params, setParams] = useSearchParams()
  const termo = params.get("busca") ?? ""
  const pagina = Math.max(1, Math.trunc(Number(params.get("pagina"))) || 1)
  const filtros = Object.fromEntries(
    nomes.flatMap((n) => (params.get(n) ? [[n, params.get(n)]] : [])),
  ) as Partial<Record<F, string>>
  const consulta = JSON.stringify({ busca: termo || undefined, ...filtros })

  const [busca, setBusca] = useState(termo)
  const [recarregar, setRecarregar] = useState(0)
  const [resultado, setResultado] = useState<Pagina<T> | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  /** Altera o endereço; valor vazio remove o parâmetro. Volta à primeira página. */
  const atualizar = useCallback(
    (mudancas: Record<string, string | undefined>, aoTopo = false) =>
      setParams(
        (atuais) => {
          const novos = new URLSearchParams(atuais)
          novos.delete("pagina")
          for (const [nome, valor] of Object.entries(mudancas)) {
            if (valor) novos.set(nome, valor)
            else novos.delete(nome)
          }
          return novos
        },
        { replace: true, preventScrollReset: !aoTopo },
      ),
    [setParams],
  )

  // Campo de texto → endereço.
  const ultimoEscrito = useRef(termo)
  useEffect(() => {
    const novo = busca.trim()
    if (novo === ultimoEscrito.current) return
    const id = setTimeout(() => {
      ultimoEscrito.current = novo
      atualizar({ busca: novo })
    }, 300)
    return () => clearTimeout(id)
  }, [busca, atualizar])

  // Endereço → campo de texto, só quando a mudança veio de fora (menu, link, voltar).
  useEffect(() => {
    if (termo === ultimoEscrito.current) return
    ultimoEscrito.current = termo
    setBusca(termo)
  }, [termo])

  // Página nova começa do início da lista.
  const setPagina = useCallback(
    (p: number) => atualizar({ pagina: p > 1 ? String(p) : undefined }, true),
    [atualizar],
  )

  useEffect(() => {
    const controller = new AbortController()
    setCarregando(true)
    setErro(null)
    buscar({ pagina, limite, ...JSON.parse(consulta) }, controller.signal)
      .then((r) => {
        if (controller.signal.aborted) return
        // A última página pode deixar de existir depois de uma remoção.
        const ultima = Math.max(1, Math.ceil(r.total / limite))
        if (pagina > ultima) setPagina(ultima)
        else setResultado(r)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setErro(mensagemDeErroApi(e, acao))
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregando(false)
      })
    return () => controller.abort()
  }, [buscar, acao, limite, pagina, consulta, recarregar, setPagina])

  return {
    busca,
    setBusca,
    filtros,
    /** Define filtros; os não citados continuam como estão. */
    setFiltros: atualizar as (mudancas: Partial<Record<F, string | undefined>>) => void,
    /** Há busca ou filtro aplicado: muda o texto da lista vazia. */
    filtrando: consulta !== "{}",
    pagina,
    setPagina,
    limite,
    resultado,
    carregando,
    erro,
    recarregar: () => setRecarregar((n) => n + 1),
  }
}

export type ListaPaginada = Pick<
  ReturnType<typeof useListaPaginada>,
  "busca" | "setBusca" | "pagina" | "setPagina" | "limite" | "carregando" | "erro" | "recarregar"
> & { resultado: Pagina<unknown> | null }
