import { useState } from "react"
import { Outlet } from "react-router"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TituloContext } from "@/hooks/use-titulo"
import { AppHeader } from "./AppHeader"
import { AppSidebar } from "./AppSidebar"

export function AppLayout() {
  const [titulo, setTitulo] = useState<string | null>(null)

  return (
    <TituloContext value={setTitulo}>
      <SidebarProvider className="flex-col">
        <AppHeader titulo={titulo} />
        <div className="flex flex-1">
          <AppSidebar />
          <SidebarInset className="min-w-0">
            <main className="min-w-0 flex-1 p-3 sm:p-4 lg:p-6">
              <div className="w-full space-y-6">
                <Outlet />
              </div>
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </TituloContext>
  )
}
