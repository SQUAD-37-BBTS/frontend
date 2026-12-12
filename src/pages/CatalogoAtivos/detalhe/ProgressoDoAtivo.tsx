import { ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { AtivoDetalhe } from "@/types"

export type Aba = "geral" | "papeis" | "questionario" | "decisoes"

interface Props {
  ativo: AtivoDetalhe
  aba: Aba
  onAbrirAba: (aba: Aba) => void
}

/** Em que ponto do fluxo o ativo está e o que falta para ser inventariado. */
export function ProgressoDoAtivo({ ativo, aba, onAbrirAba }: Props) {
  const passos: { nome: string; feito: boolean; falta: string; aba: Aba }[] = [
    { nome: "Cadastro", feito: true, falta: "", aba: "geral" },
    {
      nome: "Owner definido",
      feito: !ativo.pendencias.includes("sem_owner"),
      falta: "defina um Owner para responder pelo ativo.",
      aba: "papeis",
    },
    {
      nome: "Questionário",
      feito: !ativo.pendencias.includes("sem_questionario"),
      falta: "responda todas as perguntas do questionário de avaliação.",
      aba: "questionario",
    },
    {
      nome: "Decisão",
      feito: ativo.situacao === "Inventariado",
      falta: "o Owner registra a decisão que aprova o ativo ou aceita o risco.",
      aba: "decisoes",
    },
  ]
  const proximo = passos.find((p) => !p.feito)

  return (
    <Card size="sm">
      <CardContent className="grid gap-4">
        <ol className="grid grid-cols-4 gap-2" aria-label="Andamento do ativo">
          {passos.map((passo, i) => (
            <li
              key={passo.nome}
              aria-current={passo === proximo ? "step" : undefined}
              className="grid content-start gap-2"
            >
              <span
                aria-hidden
                className={cn(
                  "h-1 rounded-full",
                  passo.feito ? "bg-primary" : passo === proximo ? "bg-primary/35" : "bg-muted",
                )}
              />
              <span
                className={cn(
                  "flex flex-col gap-1 text-xs sm:flex-row sm:items-center sm:text-sm",
                  passo === proximo && "font-medium",
                  !passo.feito && passo !== proximo && "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                    passo.feito && "border-primary bg-primary text-primary-foreground",
                    passo === proximo && "border-primary text-primary",
                  )}
                >
                  {passo.feito ? <Check className="size-3" /> : i + 1}
                </span>
                {passo.nome}
                <span className="sr-only">{passo.feito ? "(concluído)" : "(pendente)"}</span>
              </span>
            </li>
          ))}
        </ol>

        {proximo ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              <strong className="font-medium">Próximo passo:</strong> {proximo.falta}
            </p>
            {aba !== proximo.aba && (
              <Button variant="outline" onClick={() => onAbrirAba(proximo.aba)}>
                Abrir {proximo.aba === "papeis" ? "papéis" : proximo.nome.toLowerCase()}
                <ArrowRight />
              </Button>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Ativo inventariado, sem pendências. Novas decisões continuam podendo ser registradas.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
