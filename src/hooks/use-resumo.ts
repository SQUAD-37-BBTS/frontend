import { useEffect, useState } from "react"
import { obterResumo } from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import type { ResumoDashboard } from "@/types"

/** Indicadores do catálogo (GET /dashboard), com a falha visível para a tela. */
export function useResumo({ dominioId, versao = 0 }: { dominioId?: string; versao?: number } = {}) {
  const [resumo, setResumo] = useState<ResumoDashboard | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setErro(null)
    obterResumo(dominioId, controller.signal)
      .then(setResumo)
      .catch((e) => {
        if (controller.signal.aborted) return
        // Sem números antigos na tela: eles passariam por atuais.
        setResumo(null)
        setErro(mensagemDeErroApi(e, "carregar os indicadores"))
      })
    return () => controller.abort()
  }, [dominioId, versao, tentativa])

  return { resumo, erro, recarregar: () => setTentativa((n) => n + 1) }
}
