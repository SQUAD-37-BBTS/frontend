import { criticidadeLabel } from "@/lib/ativos"
import { cn } from "@/lib/utils"
import type { Criticidade } from "@/types"

const NIVEIS = Object.keys(criticidadeLabel) as Criticidade[]

const cor: Record<Criticidade, string> = {
  Baixa: "bg-foreground",
  Media: "bg-foreground",
  Alta: "bg-tone-atencao-ponto",
  Critica: "bg-tone-perigo-ponto",
}

/** Criticidade em quatro barras crescentes, com o nome ao lado. */
export function Nivel({ criticidade, className }: { criticidade: Criticidade | null; className?: string }) {
  if (!criticidade) {
    return <span className={cn("whitespace-nowrap text-muted-foreground", className)}>Não classificada</span>
  }
  const nivel = NIVEIS.indexOf(criticidade)
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap", className)}>
      <span aria-hidden className="flex h-3.5 items-end gap-[3px]">
        {NIVEIS.map((n, i) => (
          <span
            key={n}
            className={cn("w-1 rounded-[1px]", i <= nivel ? cor[criticidade] : "bg-border")}
            style={{ height: `${40 + i * 20}%` }}
          />
        ))}
      </span>
      {criticidadeLabel[criticidade]}
    </span>
  )
}
