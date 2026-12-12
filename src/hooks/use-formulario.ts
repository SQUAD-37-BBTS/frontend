import { createContext, useContext, useEffect, useState } from "react"
import { mensagemDeErroApi } from "@/services/erros"

export interface FormDialogContexto {
  /** Informa ao modal que há algo preenchido a proteger. */
  setAlterado: (alterado: boolean) => void
  /** Fecha o modal, pedindo confirmação se houver algo preenchido. */
  cancelar: () => void
}

/** Fornecido por `FormDialog`; fora de um modal não faz nada. */
export const FormDialogContext = createContext<FormDialogContexto>({
  setAlterado: () => undefined,
  cancelar: () => undefined,
})

/** Estado de um formulário: valores, alteração, envio e mensagem de erro. */
export function useFormulario<T extends object>(inicial: T) {
  const { setAlterado, cancelar } = useContext(FormDialogContext)
  const [original, setOriginal] = useState(inicial)
  const [valores, setValores] = useState(inicial)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const alterado = JSON.stringify(valores) !== JSON.stringify(original)

  useEffect(() => setAlterado(alterado), [alterado, setAlterado])

  const set =
    <K extends keyof T>(campo: K) =>
    (valor: T[K]) =>
      setValores((v) => ({ ...v, [campo]: valor }))

  /** Executa o envio; em falha, mostra o motivo e libera o formulário. */
  const enviar = async (
    acao: () => Promise<unknown>,
    descricao: string,
    porStatus?: Record<number, string>,
  ) => {
    setErro(null)
    setEnviando(true)
    try {
      await acao()
    } catch (e) {
      setErro(mensagemDeErroApi(e, descricao, porStatus))
    } finally {
      setEnviando(false)
    }
  }

  const reiniciar = (novos: T) => {
    setOriginal(novos)
    setValores(novos)
  }

  return { valores, set, setValores, alterado, enviando, erro, setErro, enviar, cancelar, reiniciar }
}
