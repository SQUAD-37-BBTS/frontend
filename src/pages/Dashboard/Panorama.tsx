import type { ReactNode } from "react"
import { Link } from "react-router"
import { BuscaField } from "@/components/common/BuscaField"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Campo, TituloDaPagina } from "@/components/common/PageHeader"
import { TresMarias, type Estrela } from "@/components/marca/TresMarias"
import { Skeleton } from "@/components/ui/skeleton"
import { linkCatalogo } from "@/lib/catalogo"
import { NovoAtivoDialog } from "@/pages/CatalogoAtivos/NovoAtivoDialog"
import type { FiltrosAtivos } from "@/services/ativosService"
import { fonteDominios } from "@/services/opcoes"
import type { ResumoDashboard } from "@/types"

interface PanoramaProps {
  resumo: ResumoDashboard | null
  erro: string | null
  onTentar: () => void
  dominioId?: string
  onDominio: (id: string) => void
}

/** Quantos ativos em uso já estão inventariados e o que falta aos demais. */
export function Panorama({ resumo, erro, onTentar, dominioId, onDominio }: PanoramaProps) {
  return (
    <Campo>
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:items-center">
        <div className="grid justify-items-start gap-5">
          <TituloDaPagina className="max-w-[18ch]">
            {resumo ? (
              <span className="surgir">{manchete(resumo, dominioId)}</span>
            ) : erro ? (
              "Dashboard"
            ) : (
              <>
                <span className="sr-only">Dashboard</span>
                <Skeleton className="h-[1em] w-[9em] max-w-full" />
                <Skeleton className="mt-[0.15em] h-[1em] w-[7em]" />
              </>
            )}
          </TituloDaPagina>
          <div className="min-h-12 max-w-md text-base text-pretty">
            {resumo && <Composicao resumo={resumo} dominioId={dominioId} />}
          </div>
          {erro && <ErroBanner mensagem={erro} onRetry={onTentar} />}
          <div className="flex w-full max-w-lg flex-col gap-4 sm:flex-row sm:items-end">
            <NovoAtivoDialog />
            <div className="min-w-0 flex-1">
              <BuscaField
                id="dashboard-dominio"
                label="Domínio"
                fonte={fonteDominios}
                value={dominioId ?? ""}
                onChange={onDominio}
                placeholder="Todos os domínios"
              />
            </div>
          </div>
        </div>
        {!erro && <TresMarias estrelas={estrelasDe(resumo, dominioId)} />}
      </div>
    </Campo>
  )
}

const emUsoDe = (r: ResumoDashboard) => r.total - (r.por_situacao.Descontinuado ?? 0)

function manchete(resumo: ResumoDashboard, dominioId?: string) {
  const emUso = emUsoDe(resumo)
  const prontos = resumo.por_situacao.Inventariado ?? 0
  if (resumo.total === 0) {
    return dominioId ? "Nenhum ativo neste domínio" : "Cadastre o primeiro ativo de IA"
  }
  if (emUso === 0) return "Nenhum ativo em uso"
  if (emUso === 1) {
    return prontos ? "O ativo em uso está inventariado" : "O ativo em uso ainda não está inventariado"
  }
  if (prontos === emUso) return `Os ${emUso} ativos em uso estão inventariados`
  if (prontos === 0) return `Nenhum dos ${emUso} ativos em uso está inventariado`
  return `${prontos} de ${emUso} ativos em uso ${prontos === 1 ? "está inventariado" : "estão inventariados"}`
}

/** "O catálogo tem 8 ativos: 3 inventariados, 2 em rascunho e 3 descontinuados." */
function Composicao({ resumo, dominioId }: { resumo: ResumoDashboard; dominioId?: string }) {
  if (resumo.total === 0) {
    return dominioId ? (
      <p>Escolha outro domínio ou cadastre um ativo nesta área.</p>
    ) : (
      <p>
        Para ser inventariado, um ativo precisa de três coisas: um Owner, o questionário completo e
        uma decisão de aprovação.
      </p>
    )
  }
  const { Inventariado = 0, Rascunho = 0, Descontinuado = 0 } = resumo.por_situacao
  const elo = (texto: string, filtros: FiltrosAtivos) => (
    <Link
      key={texto}
      to={linkCatalogo({ dominio_id: dominioId, ...filtros })}
      viewTransition
      className="rounded-sm font-medium underline decoration-foreground/50 underline-offset-4 hover:decoration-current"
    >
      {texto}
    </Link>
  )
  const plural = (n: number, palavra: string) => `${n} ${palavra}${n === 1 ? "" : "s"}`
  const partes: ReactNode[] = [
    Inventariado > 0 && elo(plural(Inventariado, "inventariado"), { situacao: "Inventariado" }),
    Rascunho > 0 && elo(`${Rascunho} em rascunho`, { situacao: "Rascunho" }),
    Descontinuado > 0 && elo(plural(Descontinuado, "descontinuado"), { situacao: "Descontinuado" }),
  ].filter(Boolean)

  return (
    <p className="surgir">
      {dominioId ? "O domínio" : "O catálogo"} tem {elo(plural(resumo.total, "ativo"), {})}:{" "}
      {partes.map((parte, i) => [
        i > 0 && (i === partes.length - 1 ? " e " : ", "),
        parte,
      ])}
      .
    </p>
  )
}

/** A área acesa de cada estrela é a parte dos ativos em uso que já tem aquele item. */
function estrelasDe(resumo: ResumoDashboard | null, dominio_id?: string): Estrela[] {
  const emUso = resumo ? emUsoDe(resumo) : 0
  const p = resumo?.pendencias
  return [
    { nome: "com Owner", falta: p?.sem_owner, to: linkCatalogo({ dominio_id, sem_owner: true }) },
    {
      nome: "com questionário",
      falta: p?.sem_questionario,
      to: linkCatalogo({ dominio_id, sem_questionario: true }),
    },
    {
      nome: "com decisão",
      falta: p?.aguardando_decisao,
      to: linkCatalogo({ dominio_id, situacao: "Rascunho" }),
    },
  ].map(({ nome, falta, to }) => {
    const maiuscula = nome.charAt(0).toUpperCase() + nome.slice(1)
    // Carregando, ou sem ativos em uso: só o nome, sem afirmar nada.
    if (falta === undefined) return { rotulo: maiuscula, detalhe: <Skeleton className="mt-1 h-4 w-20" />, luz: 0 }
    if (emUso === 0) return { rotulo: maiuscula, detalhe: null, luz: 0 }
    const prontos = emUso - falta
    return {
      rotulo: falta === 0 ? `Todos ${nome}` : `${prontos || "Nenhum"} ${nome}`,
      detalhe: falta === 0 ? "Nada pendente" : `Falta em ${falta}`,
      luz: prontos / emUso,
      to: falta > 0 ? to : undefined,
    }
  })
}
