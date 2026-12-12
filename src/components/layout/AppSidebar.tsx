import { useLayoutEffect, useRef, useState } from "react"
import { Link, NavLink, useLocation } from "react-router"
import {
  Blocks,
  CircleHelp,
  FolderTree,
  LayoutDashboard,
  Library,
  ScrollText,
  Users,
  type LucideIcon,
} from "lucide-react"
import simbolo from "@/assets/icon-bb.svg"
import logo from "@/assets/bbts-logo-v2.svg"
import { useAuth } from "@/contexts/AuthContext"
import {
  Sidebar,
  SidebarContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"

interface Item {
  path: string
  label: string
  icon: LucideIcon
}

const principal: Item[] = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/catalogo-ativos", label: "Catálogo de ativos", icon: Library },
  { path: "/responsaveis", label: "Responsáveis", icon: Users },
]

const administracao: Item[] = [
  { path: "/dominios", label: "Domínios", icon: FolderTree },
  { path: "/modelos-tecnologias", label: "Modelos e tecnologias", icon: Blocks },
  { path: "/auditoria", label: "Auditoria", icon: ScrollText },
]

const suporte: Item[] = [{ path: "/ajuda", label: "Ajuda", icon: CircleHelp }]

const aberta = (atual: string, path: string) =>
  path === "/" ? atual === "/" : atual.startsWith(path)

function Itens({ itens }: { itens: Item[] }) {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenu>
      {itens.map(({ path, label, icon: Icone }) => (
        <SidebarMenuItem key={path}>
          <SidebarMenuButton
            tooltip={label}
            isActive={aberta(pathname, path)}
            onClick={() => setOpenMobile(false)}
            render={<NavLink to={path} end={path === "/"} viewTransition />}
          >
            <Icone strokeWidth={1.75} />
            <span>{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}

function Navegacao() {
  const { pathname } = useLocation()
  const { usuario } = useAuth()
  const admin = usuario?.papel_sistema === "Admin"
  const nav = useRef<HTMLElement>(null)
  const [marcador, setMarcador] = useState<{ top: number; height: number } | null>(null)

  // O fundo do item aberto desliza de um para o outro.
  useLayoutEffect(() => {
    const item = nav.current?.querySelector<HTMLElement>("[data-active]")
    if (!nav.current || !item) {
      setMarcador(null)
      return
    }
    const topo = nav.current.getBoundingClientRect().top - nav.current.scrollTop
    setMarcador({ top: item.getBoundingClientRect().top - topo, height: item.offsetHeight })
  }, [pathname, admin])

  return (
    <SidebarContent ref={nav} aria-label="Principal">
      {marcador && (
        <span
          aria-hidden
          className="absolute inset-x-3 rounded-lg bg-background ring-1 ring-sidebar-border transition-[top] duration-300"
          style={marcador}
        />
      )}
      <div className="pt-2">
        <Itens itens={principal} />
      </div>
      {admin && (
        <>
          <SidebarGroupLabel>Administração</SidebarGroupLabel>
          <Itens itens={administracao} />
        </>
      )}
      <div className="mt-auto pt-6">
        <Itens itens={suporte} />
      </div>
    </SidebarContent>
  )
}

export function AppSidebar() {
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          to="/"
          viewTransition
          onClick={() => setOpenMobile(false)}
          className="relative flex h-9 items-center gap-3 rounded-md"
        >
          <img
            src={logo}
            alt="BBTS"
            className="h-6 w-auto max-w-none transition-opacity duration-200 group-data-[collapsible=icon]/sidebar:opacity-0"
          />
          <span className="font-heading text-xl font-semibold text-tinta transition-opacity duration-200 group-data-[collapsible=icon]/sidebar:opacity-0">
            Orion
          </span>
          <img
            src={simbolo}
            alt=""
            className="absolute left-0 size-6 max-w-none opacity-0 transition-opacity duration-200 group-data-[collapsible=icon]/sidebar:opacity-100"
          />
        </Link>
      </SidebarHeader>
      <Navegacao />
      <SidebarRail />
    </Sidebar>
  )
}
