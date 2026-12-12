import { Link } from "react-router"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface Barra {
  id: string
  rotulo: string
  total: number
  /** Catálogo filtrado por esta categoria, quando existe o filtro. */
  to?: string
}

interface BarrasCardProps {
  titulo: string
  descricao: string
  /** Ausente enquanto carrega. */
  barras?: Barra[]
  vazio: string
}

/** Quantidade de ativos por categoria, em barras horizontais de uma só cor. */
export function BarrasCard({ titulo, descricao, barras, vazio }: BarrasCardProps) {
  const maximo = Math.max(1, ...(barras ?? []).map((b) => b.total))
  const soma = (barras ?? []).reduce((s, b) => s + b.total, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
        <CardDescription>{descricao}</CardDescription>
      </CardHeader>
      <CardContent>
        {!barras ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : barras.length === 0 ? (
          <p className="text-sm text-muted-foreground">{vazio}</p>
        ) : (
          <ul className="grid gap-1">
            {barras.map((b) => {
              const conteudo = (
                <>
                  <span className="truncate">{b.rotulo}</span>
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="h-3 rounded-r-[4px] bg-chart-1"
                      // A barra mais longa deixa espaço para o número ao lado.
                      style={{ width: `calc((100% - 2.5rem) * ${b.total / maximo})` }}
                    />
                    <span className="font-medium tabular-nums">{b.total}</span>
                  </span>
                </>
              )
              const classe = "grid gap-1 rounded-md px-2 py-1.5 -mx-2 text-sm"
              const dica = `${b.rotulo}: ${b.total} de ${soma} (${Math.round((b.total / soma) * 100)}%)`
              return (
                <li key={b.id}>
                  {b.to ? (
                    <Link
                      to={b.to}
                      title={dica}
                      className={cn(
                        classe,
                        "outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                      )}
                    >
                      {conteudo}
                    </Link>
                  ) : (
                    <div title={dica} className={cn(classe, "hover:bg-muted")}>
                      {conteudo}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
