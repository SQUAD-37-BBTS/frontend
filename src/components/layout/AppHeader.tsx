import { Fragment } from "react";
import { Link, useMatches } from "react-router";
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import logoSvg from "@/assets/bbts-logo.svg";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTituloDaAba } from "@/hooks/use-titulo";
import { PendenciasMenu } from "./PendenciasMenu";

export interface RouteHandle {
  title?: string;
}

/** `titulo` substitui o nome da página quando ele depende dos dados. */
export function AppHeader({ titulo }: { titulo: string | null }) {
  const { usuario, logout } = useAuth();
  const nome = usuario?.nome ?? "Usuário";
  const crumbs = useMatches()
    .map((match) => ({
      pathname: match.pathname,
      title: (match.handle as RouteHandle | undefined)?.title,
    }))
    .filter(
      (crumb): crumb is { pathname: string; title: string } => !!crumb.title,
    );
  if (titulo && crumbs.length) {
    crumbs[crumbs.length - 1] = { ...crumbs[crumbs.length - 1], title: titulo };
  }
  useTituloDaAba(crumbs.at(-1)?.title);

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full shrink-0 items-center gap-3 bg-primary px-4 text-primary-foreground shadow-sm">
      <SidebarTrigger className="-ml-1 hover:bg-white/15 hover:text-primary-foreground" />

      <Link to="/" className="flex shrink-0 items-center gap-2.5">
        <img src={logoSvg} alt="BBTS" className="h-6 w-auto" />
        <span className="text-lg font-semibold tracking-tight text-primary-foreground">
          Orion
        </span>
      </Link>

      {/* No celular o título da página, logo abaixo, já diz onde a pessoa está. */}
      <Breadcrumb className="ml-6 hidden min-w-0 items-center sm:flex">
        <BreadcrumbList className="flex-nowrap leading-none text-primary-foreground/70">
          {crumbs.map((crumb, index) => (
            <Fragment key={crumb.pathname}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem
                className={
                  index === crumbs.length - 1 ? "min-w-0" : "shrink-0"
                }
              >
                {index === crumbs.length - 1 ? (
                  <BreadcrumbPage className="truncate leading-none font-medium text-primary-foreground">
                    {crumb.title}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className="leading-none hover:text-primary-foreground"
                    render={<Link to={crumb.pathname} />}
                  >
                    {crumb.title}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <PendenciasMenu />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className="gap-2 px-2 hover:bg-white/15 hover:text-primary-foreground aria-expanded:bg-white/15 aria-expanded:text-primary-foreground"
                aria-label="Menu do usuário"
              />
            }
          >
            <Avatar size="sm">
              <AvatarFallback className="bg-white/20 text-primary-foreground">
                {nome.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-sm font-medium sm:inline">{nome}</span>
            <ChevronsUpDown className="opacity-70" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="truncate">
                {usuario?.email ?? "Minha conta"}
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link to="/minha-conta" />}>
              <UserRound /> Minha conta
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => void logout()}>
              <LogOut /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
