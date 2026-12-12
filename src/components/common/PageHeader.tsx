import type { ComponentProps, ReactNode } from "react"
import { useCabecalhoAzul, useTituloVisivel } from "@/hooks/use-titulo"
import { cn } from "@/lib/utils"

/** O `h1` da página. Ao sair da tela, o cabeçalho passa a mostrar o nome. */
export function TituloDaPagina({ className, ...props }: ComponentProps<"h1">) {
  return <h1 ref={useTituloVisivel()} className={cn("titulo-pagina", className)} {...props} />
}

interface PageHeaderProps {
  title: string
  description?: ReactNode
  /** Ação principal da página. */
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="grid gap-2">
        <TituloDaPagina>{title}</TituloDaPagina>
        {description && (
          <p className="max-w-2xl text-base text-pretty text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2 max-sm:*:flex-1">{actions}</div>}
    </div>
  )
}

/** Conteúdo de uma página, abaixo do cabeçalho ou do campo azul. */
export function Conteudo({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("miolo grid gap-8 pt-6 pb-16 lg:pt-8", className)} {...props} />
}

/**
 * Faixa azul, de borda a borda, no topo das páginas que mostram a situação de
 * governança. Nela os botões e as estrelas acesas ficam amarelos.
 */
export function Campo({
  azul = true,
  className,
  ...props
}: ComponentProps<"div"> & { azul?: boolean }) {
  useCabecalhoAzul(azul)
  return (
    <section
      data-tom={azul ? "azul" : undefined}
      className="bg-background text-foreground transition-colors duration-300"
    >
      <div className={cn("miolo pt-4 pb-12 lg:pt-8 lg:pb-16", className)} {...props} />
    </section>
  )
}
