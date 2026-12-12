import { Loader2 } from "lucide-react"
import logo from "@/assets/icon-bb.svg"

/** Tela inteira enquanto a sessão ou a primeira página carregam. */
export function TelaDeCarregamento() {
  return (
    <div
      role="status"
      className="flex min-h-svh flex-col items-center justify-center gap-4 bg-white"
    >
      <img src={logo} alt="BBTS Orion" className="h-[72px] w-auto" />
      <Loader2 className="size-8 animate-spin text-primary" />
      <span className="sr-only">Carregando...</span>
    </div>
  )
}
