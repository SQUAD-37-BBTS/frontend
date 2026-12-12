import type { ComponentType } from "react"
import { createBrowserRouter } from "react-router"
import { AdminRoute } from "@/components/auth/AdminRoute"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { ErroDeRota } from "@/components/common/ErroDeRota"
import { TelaDeCarregamento } from "@/components/common/TelaDeCarregamento"
import { AppLayout } from "@/components/layout/AppLayout"
import NotFound from "@/pages/NotFound"

/** Baixa o código da página só quando ela é aberta. */
const pagina = (importar: () => Promise<{ default: ComponentType }>) => ({
  lazy: async () => ({ Component: (await importar()).default }),
})

export const router = createBrowserRouter([
  {
    HydrateFallback: TelaDeCarregamento,
    ErrorBoundary: ErroDeRota,
    children: [
      { path: "/login", ...pagina(() => import("@/pages/Login/LoginPage")) },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "/",
            element: <AppLayout />,
            children: [
              {
                // Falha em uma página não derruba o menu.
                ErrorBoundary: ErroDeRota,
                children: [
                  {
                    index: true,
                    ...pagina(() => import("@/pages/Dashboard/DashboardPage")),
                    handle: { title: "Dashboard" },
                  },
                  {
                    path: "catalogo-ativos",
                    handle: { title: "Catálogo de ativos" },
                    children: [
                      {
                        index: true,
                        ...pagina(() => import("@/pages/CatalogoAtivos/CatalogoAtivosPage")),
                      },
                      {
                        path: ":id",
                        ...pagina(() => import("@/pages/CatalogoAtivos/AtivoDetalhePage")),
                        // Trocado pelo nome do ativo quando ele carrega.
                        handle: { title: "Detalhe do ativo" },
                      },
                    ],
                  },
                  {
                    path: "responsaveis",
                    ...pagina(() => import("@/pages/Responsaveis/ResponsaveisPage")),
                    handle: { title: "Responsáveis" },
                  },
                  {
                    path: "minha-conta",
                    ...pagina(() => import("@/pages/MinhaConta/MinhaContaPage")),
                    handle: { title: "Minha conta" },
                  },
                  {
                    path: "ajuda",
                    ...pagina(() => import("@/pages/Ajuda/AjudaPage")),
                    handle: { title: "Ajuda" },
                  },
                  {
                    element: <AdminRoute />,
                    children: [
                      {
                        path: "dominios",
                        ...pagina(() => import("@/pages/Dominios/DominiosPage")),
                        handle: { title: "Domínios" },
                      },
                      {
                        path: "modelos-tecnologias",
                        ...pagina(
                          () => import("@/pages/ModelosTecnologias/ModelosTecnologiasPage"),
                        ),
                        handle: { title: "Modelos e tecnologias" },
                      },
                      {
                        path: "auditoria",
                        ...pagina(() => import("@/pages/Auditoria/AuditoriaPage")),
                        handle: { title: "Auditoria" },
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
])
