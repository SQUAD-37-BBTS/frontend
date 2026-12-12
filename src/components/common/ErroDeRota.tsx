import { Button } from "@/components/ui/button"

/** Falha ao abrir uma página. O caso mais comum é a versão publicada ter mudado. */
export function ErroDeRota() {
  return (
    <div
      role="alert"
      className="flex min-h-[60svh] flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <h1 className="text-2xl font-semibold tracking-tight">Não foi possível abrir a página</h1>
      <p className="max-w-md text-muted-foreground">
        O sistema pode ter sido atualizado ou a conexão falhou. Recarregue para tentar de novo.
      </p>
      <Button onClick={() => window.location.reload()}>Recarregar</Button>
    </div>
  )
}
