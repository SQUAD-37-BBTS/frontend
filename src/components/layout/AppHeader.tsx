import { Fragment } from "react"
import { Link, useLocation, useMatches } from "react-router"
import { ChevronDown, LogOut, UserRound } from "lucide-react"
import { AvatarDaPessoa } from "@/components/common/Pessoa"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuth } from "@/contexts/AuthContext"
import { useTituloDaAba } from "@/hooks/use-titulo"
import { cn } from "@/lib/utils"
import { PendenciasMenu } from "./PendenciasMenu"

export interface RouteHandle {
  title?: string
}

interface AppHeaderProps {
  /** Substitui o nome da página quando ele depende dos dados. */
  titulo: string | null
  azul: boolean
  /** O título da página já saiu da tela. */
  rolou: boolean
}

export function AppHeader({ titulo, azul, rolou }: AppHeaderProps) {
  const crumbs = useMatches()
    .map((match) => ({
      pathname: match.pathname,
      title: (match.handle as RouteHandle | undefined)?.title,
    }))
    .filter((crumb): crumb is { pathname: string; title: string } => !!crumb.title)
  if (titulo && crumbs.length) {
    crumbs[crumbs.length - 1] = { ...crumbs[crumbs.length - 1], title: titulo }
  }
  useTituloDaAba(crumbs.at(-1)?.title)

  // Busca e filtros da lista de onde a pessoa veio.
  const consulta = (useLocation().state as { consulta?: string } | null)?.consulta

  return (
    <header
      data-tom={azul ? "azul" : undefined}
      className="sticky top-0 z-30 bg-background text-foreground [view-transition-name:cabecalho]"
    >
      <div
        className={cn(
          "miolo flex h-16 items-center gap-2 border-b border-transparent transition-colors",
          rolou && !azul && "border-border",
        )}
      >
        <SidebarTrigger className="-ml-2.5 shrink-0" />

        <Link
          to="/"
          viewTransition
          className={cn(
            "rounded-sm font-heading text-xl font-semibold transition-opacity md:hidden",
            rolou && "opacity-0",
          )}
        >
          Orion
        </Link>

        {/* No celular o título da página, logo abaixo, já diz onde a pessoa está. */}
        <Breadcrumb className="hidden min-w-0 sm:block">
          <BreadcrumbList>
            {crumbs.map((crumb, i) => {
              const atual = i === crumbs.length - 1
              // O nome da página só aparece aqui depois que o título grande sai da tela.
              const visivel = cn(
                "transition-opacity duration-200",
                atual && !rolou && "opacity-0",
              )
              return (
                <Fragment key={crumb.pathname}>
                  {i > 0 && <BreadcrumbSeparator className={visivel} />}
                  <BreadcrumbItem className={cn(atual ? "min-w-0" : "shrink-0", visivel)}>
                    {atual ? (
                      <BreadcrumbPage className="truncate">{crumb.title}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink
                        render={
                          <Link
                            to={{ pathname: crumb.pathname, search: consulta }}
                            viewTransition
                          />
                        }
                      >
                        {crumb.title}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              )
            })}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <PendenciasMenu />
          <MenuDoUsuario />
        </div>
      </div>
    </header>
  )
}

function MenuDoUsuario() {
  const { usuario, logout } = useAuth()
  const nome = usuario?.nome ?? "Usuário"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="-mr-2 gap-2 px-2 font-sans"
            aria-label="Menu do usuário"
          />
        }
      >
        <AvatarDaPessoa nome={nome} size="sm" />
        <span className="hidden max-w-40 truncate sm:inline">{nome}</span>
        <ChevronDown className="hidden sm:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">
            {usuario?.email ?? "Minha conta"}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link to="/minha-conta" viewTransition />}>
          <UserRound /> Minha conta
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => void logout()}>
          <LogOut /> Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
