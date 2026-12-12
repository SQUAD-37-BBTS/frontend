import { createContext, useContext, useEffect } from "react"

const NOME = "Orion - BBTS"

/** Nome da página atual, quando depende dos dados (ex.: nome do ativo). */
export const TituloContext = createContext<(titulo: string | null) => void>(() => undefined)

/** Troca o último item da trilha de navegação e o título da aba. */
export function useTitulo(titulo: string | undefined) {
  const definir = useContext(TituloContext)
  useEffect(() => {
    definir(titulo ?? null)
    return () => definir(null)
  }, [definir, titulo])
}

export function useTituloDaAba(titulo: string | undefined) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${NOME}` : NOME
  }, [titulo])
}
