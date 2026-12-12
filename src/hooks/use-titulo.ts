import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react"

const NOME = "Orion - BBTS"

interface PaginaContexto {
  /** Nome da página atual, quando depende dos dados (ex.: nome do ativo). */
  setTitulo: (titulo: string | null) => void
  /** O topo da página é azul: o cabeçalho segue a cor. */
  setAzul: (azul: boolean) => void
  /** O título saiu da tela ao rolar: o cabeçalho passa a mostrá-lo. */
  setRolou: (rolou: boolean) => void
}

const ignorar = () => undefined

/** Fornecido por `AppLayout`; fora dele (login, 404) não faz nada. */
export const PaginaContext = createContext<PaginaContexto>({
  setTitulo: ignorar,
  setAzul: ignorar,
  setRolou: ignorar,
})

/** Troca o último item da trilha de navegação e o título da aba. */
export function useTitulo(titulo: string | undefined) {
  const { setTitulo } = useContext(PaginaContext)
  useEffect(() => {
    setTitulo(titulo ?? null)
    return () => setTitulo(null)
  }, [setTitulo, titulo])
}

export function useTituloDaAba(titulo: string | undefined) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${NOME}` : NOME
  }, [titulo])
}

/** Cabeçalho na cor do campo azul, desde a primeira pintura. */
export function useCabecalhoAzul(azul: boolean) {
  const { setAzul } = useContext(PaginaContext)
  useLayoutEffect(() => {
    setAzul(azul)
    return () => setAzul(false)
  }, [setAzul, azul])
}

/** Ligado ao `h1`: avisa o cabeçalho quando ele sai da tela. */
export function useTituloVisivel() {
  const ref = useRef<HTMLHeadingElement>(null)
  const { setRolou } = useContext(PaginaContext)
  useEffect(() => {
    if (!ref.current) return
    // 64 px: altura do cabeçalho, que cobre o topo da página.
    const observador = new IntersectionObserver(([e]) => setRolou(!e.isIntersecting), {
      rootMargin: "-64px 0px 0px",
    })
    observador.observe(ref.current)
    return () => {
      observador.disconnect()
      setRolou(false)
    }
  }, [setRolou])
  return ref
}
