import { Carregando } from "@/components/marca/Cinturao"

/** Tela inteira enquanto a sessão ou a primeira página carregam. */
export function TelaDeCarregamento() {
  return (
    <div role="status" className="flex min-h-svh items-center justify-center">
      <span className="surgir [animation-delay:0.15s]">
        <Carregando className="h-20 w-28 text-primary" />
      </span>
      <span className="sr-only">Carregando...</span>
    </div>
  )
}
