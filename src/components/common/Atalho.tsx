import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface AtalhoProps {
  ligado: boolean
  /** Quantos registros o atalho mostra. */
  total?: number
  onClick: () => void
  children: ReactNode
}

/** Filtro pronto, de um clique: liga e desliga. */
export function Atalho({ ligado, total, onClick, children }: AtalhoProps) {
  return (
    <button
      type="button"
      aria-pressed={ligado}
      onClick={onClick}
      className={cn(
        "flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-[background-color,border-color,color,scale] duration-150 select-none active:scale-[0.97] md:h-9",
        ligado ? "border-tinta bg-tinta font-medium text-white" : "border-input hover:bg-accent",
      )}
    >
      {children}
      {total !== undefined && (
        <span
          className={cn(
            "font-heading font-semibold tabular-nums",
            !ligado && "text-muted-foreground",
          )}
        >
          {total}
        </span>
      )}
    </button>
  )
}

/** Linha de atalhos. No celular, rola para o lado. */
export function Atalhos({ children }: { children: ReactNode }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:contents">
      {children}
    </div>
  )
}
