import { useState } from "react"
import { Link } from "react-router"
import { Bell } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useResumo } from "@/hooks/use-resumo"
import { listarPendencias } from "@/lib/catalogo"

/** Sino do cabeçalho: pendências do catálogo, com atalho para cada lista. */
export function PendenciasMenu() {
  // Relê a cada abertura, para refletir o que acabou de ser resolvido.
  const [versao, setVersao] = useState(0)
  const { resumo, erro } = useResumo({ versao })
  const pendencias = resumo ? listarPendencias(resumo) : []

  return (
    <DropdownMenu onOpenChange={(aberto) => aberto && setVersao((v) => v + 1)}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={pendencias.length ? "Pendências (há itens)" : "Pendências"}
            className="relative hover:bg-white/15 hover:text-primary-foreground aria-expanded:bg-white/15 aria-expanded:text-primary-foreground"
          />
        }
      >
        <Bell />
        {pendencias.length > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 size-2.5 rounded-full bg-[#FDF429] ring-2 ring-primary md:top-0.5 md:right-1"
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Pendências do catálogo</DropdownMenuLabel>
          {pendencias.map((p) => (
            <DropdownMenuItem
              key={p.rotulo}
              className="justify-between gap-3 py-2"
              render={<Link to={p.to} />}
            >
              {p.rotulo}
              <Badge variant="atencao" className="tabular-nums">
                {p.total}
              </Badge>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {pendencias.length === 0 && (
          <p className="px-1.5 pb-2 text-sm text-muted-foreground">
            {erro ?? (resumo ? "Nenhuma pendência no momento." : "Carregando...")}
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
