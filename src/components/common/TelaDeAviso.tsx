import type { ReactNode } from "react"
import { Constelacao } from "@/components/marca/Constelacao"
import { useCabecalhoAzul } from "@/hooks/use-titulo"
import { cn } from "@/lib/utils"

interface TelaDeAvisoProps {
  titulo: string
  /** O que houve e o que dá para fazer. */
  children: ReactNode
  acoes: ReactNode
  /** Dentro do sistema, o menu e o cabeçalho continuam na tela. */
  dentroDoSistema?: boolean
  role?: "alert"
}

/** Página que não pôde ser mostrada: falta uma estrela em Órion. */
export function TelaDeAviso({ titulo, children, acoes, dentroDoSistema, role }: TelaDeAvisoProps) {
  useCabecalhoAzul(true)
  return (
    <div
      role={role}
      data-tom="azul"
      className={cn(
        "flex flex-col justify-center bg-background text-foreground",
        dentroDoSistema ? "min-h-[calc(100svh-4rem)]" : "min-h-svh",
      )}
    >
      <div className="miolo grid items-center gap-x-16 gap-y-10 py-12 md:grid-cols-2">
        <Constelacao apagada="alnitak" className="h-56 w-full md:order-last md:h-[min(62svh,34rem)]" />
        <div>
          <h1 className="titulo-pagina">{titulo}</h1>
          <p className="mt-4 max-w-lg text-base text-pretty">{children}</p>
          <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>
        </div>
      </div>
    </div>
  )
}
