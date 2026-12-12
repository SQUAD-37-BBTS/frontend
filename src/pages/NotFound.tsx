import { Link } from "react-router"
import { TelaDeAviso } from "@/components/common/TelaDeAviso"
import { Button } from "@/components/ui/button"
import { useTituloDaAba } from "@/hooks/use-titulo"

export default function NotFound() {
  useTituloDaAba("Página não encontrada")
  return (
    <TelaDeAviso
      titulo="Página não encontrada"
      acoes={
        <Button nativeButton={false} render={<Link to="/" viewTransition />}>
          Voltar para o início
        </Button>
      }
    >
      O endereço acessado não existe ou foi movido.
    </TelaDeAviso>
  )
}
