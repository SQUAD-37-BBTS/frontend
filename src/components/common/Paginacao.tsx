import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PaginacaoProps {
  pagina: number
  limite: number
  total: number
  desabilitado?: boolean
  onChange: (pagina: number) => void
}

export function Paginacao({ pagina, limite, total, desabilitado, onChange }: PaginacaoProps) {
  if (total <= limite) return null
  const totalPaginas = Math.ceil(total / limite)
  const primeiro = (pagina - 1) * limite + 1

  return (
    <nav aria-label="Páginas" className="flex items-center justify-between gap-3 text-sm sm:justify-end">
      <span className="text-muted-foreground tabular-nums">
        {primeiro}–{Math.min(total, pagina * limite)} de {total}
      </span>
      <span className="flex gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Página anterior"
          disabled={pagina <= 1 || desabilitado}
          onClick={() => onChange(pagina - 1)}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Próxima página"
          disabled={pagina >= totalPaginas || desabilitado}
          onClick={() => onChange(pagina + 1)}
        >
          <ChevronRight />
        </Button>
      </span>
    </nav>
  )
}
