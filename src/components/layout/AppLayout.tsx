import { useMemo, useState } from "react"
import { Outlet, ScrollRestoration } from "react-router"
import { SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { PaginaContext } from "@/hooks/use-titulo"
import { AppHeader } from "./AppHeader"
import { AppSidebar } from "./AppSidebar"

export function AppLayout() {
  const [titulo, setTitulo] = useState<string | null>(null)
  const [azul, setAzul] = useState(false)
  const [rolou, setRolou] = useState(false)
  const pagina = useMemo(() => ({ setTitulo, setAzul, setRolou }), [])

  return (
    <PaginaContext value={pagina}>
      <TooltipProvider>
        <SidebarProvider>
          <a
            href="#conteudo"
            className="fixed top-2 left-2 z-60 -translate-y-20 rounded-lg bg-tinta px-4 py-2.5 font-heading font-medium text-white focus:translate-y-0"
          >
            Ir para o conteúdo
          </a>
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <AppHeader titulo={titulo} azul={azul} rolou={rolou} />
            <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
              <Outlet />
            </main>
          </div>
        </SidebarProvider>
      </TooltipProvider>
      {/* Página nova começa no topo; voltar devolve a posição da lista. */}
      <ScrollRestoration />
    </PaginaContext>
  )
}
