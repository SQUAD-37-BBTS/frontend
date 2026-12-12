import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface MensagemProps {
  titulo: string
  children?: ReactNode
  /** Próximo passo possível a partir daqui. */
  acao?: ReactNode
  className?: string
}

/** Lista vazia ou sem resultados: diz o que houve e o que dá para fazer. */
export function Mensagem({ titulo, children, acao, className }: MensagemProps) {
  return (
    <div className={cn("surgir grid max-w-lg justify-items-start gap-1.5 py-10", className)}>
      <p className="titulo-item">{titulo}</p>
      {children && <p className="text-pretty text-muted-foreground">{children}</p>}
      {acao && <div className="pt-3">{acao}</div>}
    </div>
  )
}
