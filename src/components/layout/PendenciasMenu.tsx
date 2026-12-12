import { useState } from "react"
import { Link } from "react-router"
import { Bell } from "lucide-react"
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
            className="relative"
          />
        }
      >
        <Bell strokeWidth={1.75} />
        {pendencias.length > 0 && (
          <span
            aria-hidden
            className="acender absolute top-2 right-2 size-2.5 rounded-full bg-primary ring-2 ring-background"
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Pendências do catálogo</DropdownMenuLabel>
          {pendencias.map((p) => (
            <DropdownMenuItem
              key={p.rotulo}
              className="justify-between gap-3"
              render={<Link to={p.to} viewTransition />}
            >
              {p.rotulo}
              <strong className="font-heading font-semibold tabular-nums">{p.total}</strong>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {pendencias.length === 0 && (
          <p className="px-2.5 pb-2.5 text-sm">
            {erro ?? (resumo ? "Nenhuma pendência no momento." : "Carregando...")}
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
