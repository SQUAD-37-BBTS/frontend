import { useState, type ReactNode } from "react"
import { AlertDialog } from "@base-ui/react/alert-dialog"
import { Loader2 } from "lucide-react"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Button } from "@/components/ui/button"
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { mensagemDeErroApi } from "@/services/erros"

interface ConfirmarDialogProps {
  aberto: boolean
  onFechar: () => void
  titulo: string
  /** Consequência da ação, em uma ou duas frases. */
  descricao: ReactNode
  rotuloConfirmar: string
  rotuloCancelar?: string
  /** Falhas ficam no próprio diálogo, que só fecha quando a ação dá certo. */
  onConfirmar: () => Promise<unknown> | void
  /** Troca a mensagem de falha quando a tela conhece melhor o motivo. */
  errosPorStatus?: Record<number, string>
  destrutivo?: boolean
  bloqueado?: boolean
  children?: ReactNode
}

/** Pede confirmação de ações sem volta. Clicar fora não confirma nem fecha. */
export function ConfirmarDialog({
  aberto,
  onFechar,
  titulo,
  descricao,
  rotuloConfirmar,
  rotuloCancelar = "Cancelar",
  onConfirmar,
  errosPorStatus,
  destrutivo,
  bloqueado,
  children,
}: ConfirmarDialogProps) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const confirmar = async () => {
    setErro(null)
    setEnviando(true)
    try {
      await onConfirmar()
      onFechar()
    } catch (e) {
      setErro(mensagemDeErroApi(e, undefined, errosPorStatus))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AlertDialog.Root
      open={aberto}
      onOpenChange={(abrir) => {
        if (abrir || enviando) return
        setErro(null)
        onFechar()
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descricao}</DialogDescription>
        </DialogHeader>
        {children}
        {erro && <ErroBanner mensagem={erro} />}
        <DialogFooter>
          <AlertDialog.Close render={<Button variant="outline" disabled={enviando} />}>
            {rotuloCancelar}
          </AlertDialog.Close>
          <Button
            variant={destrutivo ? "destructive" : "default"}
            disabled={enviando || bloqueado}
            onClick={() => void confirmar()}
          >
            {enviando && <Loader2 className="animate-spin" />} {rotuloConfirmar}
          </Button>
        </DialogFooter>
      </DialogContent>
    </AlertDialog.Root>
  )
}
