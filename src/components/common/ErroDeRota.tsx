import { useContext } from "react"
import { TelaDeAviso } from "@/components/common/TelaDeAviso"
import { Button } from "@/components/ui/button"
import { SidebarContext } from "@/components/ui/sidebar"

/** Falha ao abrir uma página. O caso mais comum é a versão publicada ter mudado. */
export function ErroDeRota() {
  return (
    <TelaDeAviso
      role="alert"
      titulo="Não foi possível abrir a página"
      dentroDoSistema={useContext(SidebarContext) !== null}
      acoes={<Button onClick={() => window.location.reload()}>Recarregar</Button>}
    >
      O sistema pode ter sido atualizado ou a conexão falhou. Recarregue para tentar de novo.
    </TelaDeAviso>
  )
}
