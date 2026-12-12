import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface SecaoProps {
  titulo: string
  descricao?: ReactNode
  /** Botões à direita do título. */
  acoes?: ReactNode
  className?: string
  children: ReactNode
}

/** Bloco de conteúdo: título, linha e espaço, sem cartão em volta. */
export function Secao({ titulo, descricao, acoes, className, children }: SecaoProps) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b pb-3 sm:flex-nowrap">
        <div className="grid gap-0.5">
          <h2 className="titulo-secao">{titulo}</h2>
          {descricao && <p className="text-sm text-muted-foreground">{descricao}</p>}
        </div>
        {acoes && <div className="flex shrink-0 items-center gap-2">{acoes}</div>}
      </div>
      <div className="pt-4">{children}</div>
    </section>
  )
}
