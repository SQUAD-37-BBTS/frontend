import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

const PARTICULAS = ["de", "da", "do", "das", "dos", "e"]

/** Primeira letra do primeiro e do último nome. */
function iniciais(nome: string) {
  const partes = nome.split(/\s+/).filter((p) => p && !PARTICULAS.includes(p.toLowerCase()))
  return [partes[0], partes.length > 1 ? partes.at(-1) : undefined]
    .map((p) => p?.charAt(0).toUpperCase() ?? "")
    .join("")
}

export function AvatarDaPessoa({
  nome,
  ...props
}: { nome: string } & Omit<React.ComponentProps<typeof Avatar>, "children">) {
  return (
    <Avatar aria-hidden {...props}>
      <AvatarFallback>{iniciais(nome)}</AvatarFallback>
    </Avatar>
  )
}

/** Avatar com as iniciais e o nome. `detalhe` fica na segunda linha. */
export function Pessoa({
  nome,
  detalhe,
  className,
}: {
  nome: string
  detalhe?: string | null
  className?: string
}) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <AvatarDaPessoa nome={nome} size={detalhe ? "default" : "sm"} />
      <span className="grid min-w-0">
        <span className="break-words">{nome}</span>
        {detalhe && <span className="break-words text-xs text-muted-foreground">{detalhe}</span>}
      </span>
    </span>
  )
}

/** Todas as pessoas de um papel, em uma célula de tabela. */
export function Pessoas({ nomes }: { nomes: string[] }) {
  if (nomes.length === 0) return <span className="text-muted-foreground">—</span>
  if (nomes.length === 1) return <Pessoa nome={nomes[0]} />
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <span className="flex shrink-0 -space-x-2">
        {nomes.slice(0, 3).map((nome, i) => (
          <AvatarDaPessoa key={i} nome={nome} size="sm" className="ring-2 ring-background" />
        ))}
      </span>
      <span className="min-w-0 break-words">{nomes.join(", ")}</span>
    </span>
  )
}
