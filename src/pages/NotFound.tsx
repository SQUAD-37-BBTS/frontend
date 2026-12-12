import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { useTituloDaAba } from "@/hooks/use-titulo"

export default function NotFound() {
  useTituloDaAba("Página não encontrada")
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Página não encontrada</h1>
      <p className="text-muted-foreground">
        O endereço acessado não existe ou foi movido.
      </p>
      <Button nativeButton={false} render={<Link to="/" />}>
        Voltar para o início
      </Button>
    </div>
  )
}
