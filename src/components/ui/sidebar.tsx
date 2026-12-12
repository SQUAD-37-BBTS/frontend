import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Menu } from "lucide-react"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "15.5rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "4.5rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

/** A última escolha da pessoa; sem ela, só ícones nas telas de tablet. */
function estadoInicial() {
  const salvo = document.cookie.match(new RegExp(`(?:^|; )${SIDEBAR_COOKIE_NAME}=(true|false)`))
  return salvo ? salvo[1] === "true" : window.innerWidth >= 1024
}

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

function SidebarProvider({ className, style, children, ...props }: React.ComponentProps<"div">) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)
  const [open, setOpen] = React.useState(estadoInicial)

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((aberto) => !aberto)
      return
    }
    document.cookie = `${SIDEBAR_COOKIE_NAME}=${!open}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    setOpen(!open)
  }, [isMobile, open])

  // Adds a keyboard shortcut to toggle the sidebar.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({ state, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [state, isMobile, openMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        style={
          {
            "--sidebar-width": SIDEBAR_WIDTH,
            "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={cn("flex min-h-svh w-full", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

function Sidebar({ className, children, ...props }: React.ComponentProps<"div">) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className="w-(--sidebar-width) gap-0 bg-sidebar text-sidebar-foreground"
          style={{ "--sidebar-width": SIDEBAR_WIDTH_MOBILE } as React.CSSProperties}
          side="left"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription>Navegação principal do sistema.</SheetDescription>
          </SheetHeader>
          {children}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="group/sidebar hidden shrink-0 text-sidebar-foreground md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? "icon" : ""}
      data-slot="sidebar"
    >
      {/* Ocupa no fluxo a largura do menu, que é fixo. */}
      <div
        data-slot="sidebar-gap"
        className="w-(--sidebar-width) transition-[width] duration-300 group-data-[collapsible=icon]/sidebar:w-(--sidebar-width-icon)"
      />
      <div
        data-slot="sidebar-container"
        data-sidebar="sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex [view-transition-name:menu] w-(--sidebar-width) flex-col bg-sidebar transition-[width] duration-300 group-data-[collapsible=icon]/sidebar:w-(--sidebar-width-icon)",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}

function SidebarTrigger({ className, ...props }: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      className={cn(className)}
      onClick={toggleSidebar}
      {...props}
    >
      <Menu />
      <span className="sr-only">Abrir ou recolher o menu</span>
    </Button>
  )
}

/** Borda do menu: um clique também abre ou recolhe. */
function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Abrir ou recolher o menu"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Abrir ou recolher o menu"
      className={cn(
        "absolute inset-y-0 -right-2 z-20 hidden w-4 cursor-w-resize group-data-[state=collapsed]/sidebar:cursor-e-resize after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:transition-colors hover:after:bg-input md:block",
        className
      )}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex h-16 shrink-0 items-center px-6", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "no-scrollbar relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pb-4",
        className
      )}
      {...props}
    />
  )
}

/** Recolhido, o nome do grupo vira uma linha: os itens não mudam de altura na tela. */
function SidebarGroupLabel({ className, children, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "relative flex h-11 shrink-0 items-end px-3 pb-2 text-xs whitespace-nowrap text-muted-foreground before:absolute before:inset-x-3 before:top-1/2 before:h-px before:bg-sidebar-border before:opacity-0 before:transition-opacity group-data-[collapsible=icon]/sidebar:before:opacity-100",
        className
      )}
      {...props}
    >
      <span className="transition-opacity group-data-[collapsible=icon]/sidebar:opacity-0">
        {children}
      </span>
    </h2>
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-0.5", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("relative", className)}
      {...props}
    />
  )
}

function SidebarMenuButton({
  render,
  isActive = false,
  tooltip,
  className,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    isActive?: boolean
    /** Nome do item, mostrado ao lado quando só o ícone aparece. */
    tooltip: string
  }) {
  const { isMobile, state } = useSidebar()
  const comp = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "flex h-11 w-full items-center gap-3 overflow-hidden rounded-lg px-3.5 text-left text-sm whitespace-nowrap transition-[background-color,color] duration-150 focus-visible:-outline-offset-2 not-data-active:hover:bg-sidebar-accent not-data-active:hover:text-sidebar-accent-foreground data-active:font-medium data-active:text-sidebar-accent-foreground md:h-10 [&>svg]:size-5 [&>svg]:shrink-0 data-active:[&>svg]:text-sidebar-primary",
          className
        ),
      },
      props
    ),
    render: <TooltipTrigger render={render} />,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      active: isActive,
    },
  })

  return (
    <Tooltip>
      {comp}
      <TooltipContent side="right" hidden={state !== "collapsed" || isMobile}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}

export {
  Sidebar,
  SidebarContext,
  SidebarContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
}
