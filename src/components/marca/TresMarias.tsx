import type { ComponentProps, ReactNode } from "react"
import { Link } from "react-router"
import { cn } from "@/lib/utils"

export interface Estrela {
  rotulo: string
  detalhe: ReactNode
  /** Quanto está resolvido, de 0 a 1: é a área acesa do disco. */
  luz: number
  /** O próximo passo chama a atenção com um anel que se abre. */
  proxima?: boolean
  /** Com destino ou ação, a estrela inteira vira link ou botão. */
  to?: string
  onClick?: () => void
}

/** O cinturão de Órion em tamanho grande, com nome e situação de cada estrela. */
export function TresMarias({
  estrelas,
  className,
  ...props
}: { estrelas: Estrela[] } & Omit<ComponentProps<"ol">, "children">) {
  return (
    <ol
      {...props}
      className={cn(
        "relative grid grid-cols-3 [--degrau:1.25rem] [--estrela:4rem] sm:[--degrau:2.25rem] sm:[--estrela:5.5rem]",
        className,
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-x-[16.667%] top-[calc(var(--estrela)/2)] h-[calc(var(--degrau)*2)] w-[66.667%] overflow-visible"
      >
        <line
          x1="0"
          y1="100"
          x2="100"
          y2="0"
          className="stroke-border"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {estrelas.map((e, i) => (
        <li
          key={i}
          className="relative flex justify-center px-1"
          style={{ marginTop: `calc(var(--degrau) * ${2 - i})` }}
        >
          <Item estrela={e} ordem={i} />
        </li>
      ))}
    </ol>
  )
}

function Item({ estrela, ordem }: { estrela: Estrela; ordem: number }) {
  const { rotulo, detalhe, luz, proxima, to, onClick } = estrela
  const classe = "group/estrela flex flex-col items-center rounded-lg text-center"
  const conteudo = (
    <>
      {/* O fundo em volta interrompe a linha antes da estrela. */}
      <span className="relative size-(--estrela) rounded-full bg-background ring-10 ring-background sm:ring-14">
        {proxima && (
          <span aria-hidden className="chamar absolute inset-0 rounded-full border-2 border-foreground" />
        )}
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-full border-[1.5px] transition-[border-color,scale] duration-300 group-[a:hover,button:hover]/estrela:scale-105 group-[a:hover,button:hover]/estrela:border-foreground",
            proxima ? "border-2 border-foreground" : "border-input",
          )}
        />
        <span
          aria-hidden
          className="absolute inset-[7%] rounded-full bg-primary transition-[scale] duration-700 ease-mola"
          style={{ scale: Math.sqrt(luz), transitionDelay: `${ordem * 0.12}s` }}
        />
      </span>
      <span className="titulo-item mt-4 text-balance sm:mt-5">{rotulo}</span>
      <span
        className={cn(
          "mt-0.5 text-xs text-pretty sm:text-sm",
          (to || onClick) &&
            "underline decoration-foreground/50 underline-offset-4 group-hover/estrela:decoration-current",
        )}
      >
        {detalhe}
      </span>
    </>
  )
  if (to) {
    return (
      <Link to={to} viewTransition className={classe}>
        {conteudo}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(classe, "cursor-pointer")}>
        {conteudo}
      </button>
    )
  }
  return <div className={classe}>{conteudo}</div>
}
