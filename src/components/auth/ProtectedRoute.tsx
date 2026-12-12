import { Navigate, Outlet, useLocation } from "react-router"
import { TelaDeCarregamento } from "@/components/common/TelaDeCarregamento"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"

/** Só renderiza as rotas filhas para quem está autenticado. */
export function ProtectedRoute() {
  const { status, recarregarUsuario, logout } = useAuth()
  const location = useLocation()

  if (status === "carregando") return <TelaDeCarregamento />
  if (status === "indisponivel") {
    return (
      <div
        role="alert"
        className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <h1 className="text-2xl font-semibold tracking-tight">Servidor indisponível</h1>
        <p className="max-w-md text-muted-foreground">
          Não foi possível falar com o Orion agora. Sua sessão continua salva: tente novamente em
          instantes.
        </p>
        <div className="flex gap-2">
          <Button onClick={() => void recarregarUsuario()}>Tentar novamente</Button>
          <Button variant="outline" onClick={() => void logout()}>
            Sair
          </Button>
        </div>
      </div>
    )
  }
  if (status === "anonimo") {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}
