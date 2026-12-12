import { useCallback, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Carregando } from "@/components/marca/Cinturao"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FormDialogContext } from "@/hooks/use-formulario"
import { cn } from "@/lib/utils"

interface FormDialogProps {
  aberto: boolean
  onAbertoChange: (aberto: boolean) => void
  className?: string
  children: ReactNode
}

/**
 * Modal de formulário. Clicar fora, Esc, "X" e "Cancelar" pedem confirmação
 * quando há algo preenchido. Para fechar depois de salvar, chame
 * `onAbertoChange(false)` diretamente. O conteúdo usa `useFormulario`.
 */
export function FormDialog({ aberto, onAbertoChange, className, children }: FormDialogProps) {
  const [alterado, setAlterado] = useState(false)
  const [descartando, setDescartando] = useState(false)

  const cancelar = useCallback(() => {
    if (alterado) setDescartando(true)
    else onAbertoChange(false)
  }, [alterado, onAbertoChange])

  const contexto = useMemo(() => ({ setAlterado, cancelar }), [cancelar])

  return (
    <Dialog open={aberto} onOpenChange={(abrir) => (abrir ? onAbertoChange(true) : cancelar())}>
      <DialogContent className={cn("overflow-hidden sm:max-w-xl", className)}>
        <FormDialogContext value={contexto}>{children}</FormDialogContext>
        <ConfirmarDialog
          aberto={descartando}
          onFechar={() => setDescartando(false)}
          titulo="Descartar o que foi preenchido?"
          descricao="As informações deste formulário ainda não foram salvas."
          rotuloConfirmar="Descartar"
          rotuloCancelar="Continuar editando"
          destrutivo
          onConfirmar={() => onAbertoChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

interface FormularioModalProps {
  titulo: string
  descricao?: ReactNode
  /** Entre o título e os campos (ex.: etapas). */
  topo?: ReactNode
  onEnviar: () => void
  onCancelar: () => void
  enviando: boolean
  erro: string | null
  rotuloEnviar: string
  bloqueado?: boolean
  /** Substitui "Cancelar" e o botão de envio. */
  rodape?: ReactNode
  children: ReactNode
}

/** Cabeçalho e rodapé fixos; só os campos rolam em telas baixas. */
export function FormularioModal({
  titulo,
  descricao,
  topo,
  onEnviar,
  onCancelar,
  enviando,
  erro,
  rotuloEnviar,
  bloqueado,
  rodape,
  children,
}: FormularioModalProps) {
  return (
    <form
      className="flex min-h-0 flex-col gap-5"
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        // Formulários em portal propagam o envio pela árvore do React.
        event.stopPropagation()
        onEnviar()
      }}
    >
      <DialogHeader className="pr-10">
        <DialogTitle>{titulo}</DialogTitle>
        {descricao && <DialogDescription>{descricao}</DialogDescription>}
      </DialogHeader>
      {topo}
      <div className="-mx-5 grid min-h-0 gap-5 overflow-y-auto overscroll-contain px-5 py-1 sm:-mx-7 sm:px-7">
        {children}
      </div>
      {erro && <ErroBanner mensagem={erro} />}
      <DialogFooter>
        {rodape ?? (
          <>
            <Button type="button" variant="outline" onClick={onCancelar} disabled={enviando}>
              Cancelar
            </Button>
            <Button type="submit" disabled={enviando || bloqueado}>
              {enviando && <Carregando />} {rotuloEnviar}
            </Button>
          </>
        )}
      </DialogFooter>
    </form>
  )
}
