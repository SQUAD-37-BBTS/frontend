import { Navigate, Outlet, useLocation } from "react-router"
import { TelaDeAviso } from "@/components/common/TelaDeAviso"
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
      <TelaDeAviso
        role="alert"
        titulo="Servidor indisponível"
        acoes={
          <>
            <Button onClick={() => void recarregarUsuario()}>Tentar novamente</Button>
            <Button variant="outline" onClick={() => void logout()}>
              Sair
            </Button>
          </>
        }
      >
        Não foi possível falar com o Orion agora. Sua sessão continua salva: tente novamente em
        instantes.
      </TelaDeAviso>
    )
  }
  if (status === "anonimo") {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}
