import { Button } from "@/components/ui/button"

/** Falha ao carregar ou salvar, junto do que falhou. */
export function ErroBanner({ mensagem, onRetry }: { mensagem: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="surgir flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-lg bg-tone-perigo-fundo px-4 py-3 text-sm text-tone-perigo"
    >
      <span>{mensagem}</span>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-foreground"
          onClick={onRetry}
        >
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
