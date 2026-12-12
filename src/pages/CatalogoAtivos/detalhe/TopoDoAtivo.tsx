import type { ReactNode } from "react"
import { ChevronLeft } from "lucide-react"
import { Link } from "react-router"
import { Campo, TituloDaPagina } from "@/components/common/PageHeader"
import { TresMarias, type Estrela } from "@/components/marca/TresMarias"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ABA_DO_PASSO, andamentoDe, type Aba, type ChavePasso } from "@/lib/andamento"
import { resultadoLabel } from "@/lib/ativos"
import { PERGUNTAS } from "@/lib/questionario"
import { cn } from "@/lib/utils"
import type { AtivoDetalhe, Decisao, SituacaoAtivo } from "@/types"

const PASSO: Record<ChavePasso, { tarefa: string; botao: string; ajuda: string; quem: string }> = {
  owner: {
    tarefa: "definir o Owner",
    botao: "Definir Owner",
    ajuda: "O Owner responde pelo ativo: cuida dos papéis e registra as decisões.",
    quem: "Sem Owner, só um Admin define os papéis deste ativo.",
  },
  questionario: {
    tarefa: "completar o questionário",
    botao: "Responder questionário",
    ajuda: "São perguntas de sim ou não sobre uso de IA, dados e riscos.",
    quem: "Quem responde é o Owner, o Responsável Técnico ou um Admin.",
  },
  decisao: {
    tarefa: "registrar a decisão",
    botao: "Registrar decisão",
    ajuda: "Aprovar o ativo ou aceitar o risco conclui o inventário.",
    quem: "Quem decide é o Owner ou um Admin.",
  },
}

interface TopoDoAtivoProps {
  id: string
  /** Conhecidos antes da resposta da API quando a pessoa veio de uma lista. */
  nome?: string
  situacao?: SituacaoAtivo
  ativo: AtivoDetalhe | null
  decisoes: Decisao[] | null
  /** Perguntas já respondidas e salvas. */
  respondidas: number
  /** O que a pessoa pode resolver neste ativo. */
  pode: Record<ChavePasso, boolean>
  catalogo: string
  /** Botões depois do próximo passo. */
  acoes?: ReactNode
  onResolver: (passo: ChavePasso) => void
  onAbrirAba: (aba: Aba) => void
}

/** Nome do ativo, o próximo passo e as três estrelas que faltam ou já estão acesas. */
export function TopoDoAtivo({
  id,
  nome,
  situacao,
  ativo,
  decisoes,
  respondidas,
  pode,
  catalogo,
  acoes,
  onResolver,
  onAbrirAba,
}: TopoDoAtivoProps) {
  const emUso = situacao !== "Descontinuado"
  const proximo = ativo && emUso ? andamentoDe(ativo).proximo : null

  return (
    <Campo azul={emUso}>
      <div
        className={cn(
          "grid gap-x-12 gap-y-12",
          emUso && "lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:items-center",
        )}
      >
        <div className="grid min-w-0 justify-items-start gap-6">
          <div className="grid max-w-full justify-items-start gap-3">
            {/* A partir de 640 px, a trilha de navegação do cabeçalho faz este papel. */}
            <Link
              to={catalogo}
              viewTransition
              className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-sm sm:hidden"
            >
              <ChevronLeft className="size-4" /> Voltar ao catálogo
            </Link>
            <TituloDaPagina
              className="max-w-full break-words"
              style={{ viewTransitionName: `ativo-${id}` }}
            >
              {nome ?? (
                <>
                  <span className="sr-only">Detalhe do ativo</span>
                  <Skeleton className="h-[1em] w-[9em] max-w-full" />
                </>
              )}
            </TituloDaPagina>
            {ativo ? (
              <p className="text-base">
                {ativo.tipo_componente} em {ativo.dominio.nome}
              </p>
            ) : (
              <Skeleton className="h-[1.6em] w-56" />
            )}
          </div>

          {!emUso ? (
            <p className="text-base">
              Este ativo foi descontinuado e está disponível só para consulta.
            </p>
          ) : !ativo ? (
            <Skeleton className="h-14 w-80 max-w-full" />
          ) : proximo ? (
            <div className="grid max-w-md gap-1.5">
              <p className="titulo-secao">
                {ativo.situacao === "Inventariado"
                  ? `Já inventariado, mas falta ${PASSO[proximo.chave].tarefa}`
                  : `Próximo passo: ${PASSO[proximo.chave].tarefa}`}
              </p>
              <p className="text-base text-pretty">
                {pode[proximo.chave] ? PASSO[proximo.chave].ajuda : PASSO[proximo.chave].quem}
              </p>
            </div>
          ) : (
            <div className="grid max-w-md gap-1.5">
              <p className="titulo-secao">Ativo inventariado, sem pendências</p>
              <p className="text-base">Novas decisões continuam podendo ser registradas.</p>
            </div>
          )}

          {ativo && (
            <div className="flex flex-wrap gap-2 empty:hidden">
              {proximo && pode[proximo.chave] && (
                <Button onClick={() => onResolver(proximo.chave)}>
                  {PASSO[proximo.chave].botao}
                </Button>
              )}
              {acoes}
            </div>
          )}
        </div>

        {emUso && (
          <TresMarias
            aria-label="Andamento do ativo"
            estrelas={estrelasDe(ativo, decisoes, respondidas, onAbrirAba)}
          />
        )}
      </div>
    </Campo>
  )
}

function estrelasDe(
  ativo: AtivoDetalhe | null,
  decisoes: Decisao[] | null,
  respondidas: number,
  onAbrirAba: (aba: Aba) => void,
): Estrela[] {
  if (!ativo) {
    return ["Owner", "Questionário", "Decisão"].map((rotulo) => ({
      rotulo,
      detalhe: <Skeleton className="mt-1 h-4 w-20" />,
      luz: 0,
    }))
  }

  const { feito, proximo } = andamentoDe(ativo)
  const owners = ativo.papel_ativo
    .filter((p) => p.tipo_papel === "Owner" && p.pessoa.ativo !== false)
    .map((p) => p.pessoa.nome)
  // A decisão que inventariou o ativo, ou a última que o confirmou.
  const aprovacao = decisoes?.find(
    (d) => d.resultado_decisao === "Aprovado" || d.resultado_decisao === "Risco_Aceito",
  )
  const total = PERGUNTAS.length

  const estrela = (chave: ChavePasso, rotulo: string, detalhe: string, luz: number): Estrela => ({
    rotulo,
    detalhe,
    luz: feito[chave] ? 1 : luz,
    proxima: proximo?.chave === chave,
    onClick: () => onAbrirAba(ABA_DO_PASSO[chave]),
  })

  return [
    estrela(
      "owner",
      "Owner",
      !feito.owner
        ? "Falta definir"
        : owners.length > 1
          ? `${owners[0]} e mais ${owners.length - 1}`
          : owners[0],
      0,
    ),
    estrela(
      "questionario",
      "Questionário",
      feito.questionario
        ? "Completo"
        : respondidas === 0
          ? "Falta responder"
          : respondidas < total
            ? `${respondidas} de ${total} respostas`
            : "Falta o modelo",
      // Enquanto incompleto, o disco nunca chega a encher.
      Math.min(respondidas / total, 0.85),
    ),
    estrela(
      "decisao",
      "Decisão",
      !feito.decisao
        ? "Falta registrar"
        : aprovacao
          ? resultadoLabel[aprovacao.resultado_decisao]
          : "Registrada",
      0,
    ),
  ]
}
