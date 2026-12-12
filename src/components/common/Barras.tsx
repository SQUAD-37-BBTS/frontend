import { Link } from "react-router"
import { Secao } from "@/components/common/Secao"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface Barra {
  id: string
  rotulo: string
  total: number
  /** Catálogo filtrado por esta categoria, quando existe o filtro. */
  to?: string
}

interface BarrasProps {
  titulo: string
  descricao: string
  /** Ausente enquanto carrega. */
  barras?: Barra[]
  vazio: string
}

/** Quantidade de ativos por categoria, em barras horizontais de uma só cor. */
export function Barras({ titulo, descricao, barras, vazio }: BarrasProps) {
  const maximo = Math.max(1, ...(barras ?? []).map((b) => b.total))
  const soma = (barras ?? []).reduce((s, b) => s + b.total, 0)

  return (
    <Secao titulo={titulo} descricao={descricao}>
      {!barras ? (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      ) : barras.length === 0 ? (
        <p className="text-muted-foreground">{vazio}</p>
      ) : (
        <ul className="grid gap-1">
          {barras.map((b, i) => {
            const conteudo = (
              <>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate">{b.rotulo}</span>
                  <span className="font-heading font-semibold tabular-nums">{b.total}</span>
                </span>
                <span
                  aria-hidden
                  className="crescer h-2 rounded-r-[4px] bg-chart-1"
                  style={{ width: `${(b.total / maximo) * 100}%`, animationDelay: `${i * 0.05}s` }}
                />
              </>
            )
            const classe = "-mx-3 grid gap-1.5 rounded-lg px-3 py-2"
            const dica = `${b.rotulo}: ${b.total} de ${soma} (${Math.round((b.total / soma) * 100)}%)`
            return (
              <li key={b.id}>
                {b.to ? (
                  <Link
                    to={b.to}
                    viewTransition
                    title={dica}
                    className={cn(classe, "transition-colors hover:bg-accent")}
                  >
                    {conteudo}
                  </Link>
                ) : (
                  <div title={dica} className={classe}>
                    {conteudo}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Secao>
  )
}
