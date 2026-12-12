import { AlertTriangle, CheckCircle2, FileQuestion, Layers, UserCheck } from "lucide-react"
import { StatCard } from "@/components/common/StatCard"
import { linkCatalogo } from "@/lib/catalogo"
import type { ResumoDashboard } from "@/types"

interface ResumoCardsProps {
  resumo: ResumoDashboard | null
  /** Domínio aplicado aos números, repetido nos links. */
  dominioId?: string
}

/** Indicadores do catálogo. Cada um abre a lista dos ativos que contou. */
export function ResumoCards({ resumo, dominioId: dominio_id }: ResumoCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatCard
        label="Total de ativos"
        value={resumo?.total}
        icon={<Layers />}
        to={linkCatalogo({ dominio_id })}
      />
      <StatCard
        label="Inventariados"
        value={resumo ? (resumo.por_situacao.Inventariado ?? 0) : undefined}
        icon={<CheckCircle2 />}
        to={linkCatalogo({ dominio_id, situacao: "Inventariado" })}
      />
      <StatCard
        label="Aguardando decisão"
        value={resumo?.pendencias.aguardando_decisao}
        icon={<FileQuestion />}
        to={linkCatalogo({ dominio_id, situacao: "Rascunho" })}
      />
      <StatCard
        label="Sem Owner"
        value={resumo?.pendencias.sem_owner}
        icon={resumo?.pendencias.sem_owner ? <AlertTriangle /> : <UserCheck />}
        to={linkCatalogo({ dominio_id, sem_owner: true })}
      />
    </div>
  )
}
