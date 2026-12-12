import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { CheckCircle2, ChevronRight, Library } from "lucide-react"
import { BarrasCard } from "@/components/common/BarrasCard"
import { BuscaField } from "@/components/common/BuscaField"
import { ErroBanner } from "@/components/common/ErroBanner"
import { PageHeader } from "@/components/common/PageHeader"
import { ResumoCards } from "@/components/common/ResumoCards"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useResumo } from "@/hooks/use-resumo"
import { opcoesCriticidade, situacaoVariant, trilhas } from "@/lib/ativos"
import { linkCatalogo, listarPendencias } from "@/lib/catalogo"
import { NovoAtivoDialog } from "@/pages/CatalogoAtivos/NovoAtivoDialog"
import { listarAtivos } from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import { fonteDominios } from "@/services/opcoes"
import type { Ativo, ResumoDashboard } from "@/types"

export default function DashboardPage() {
  const [params, setParams] = useSearchParams()
  const dominioId = params.get("dominio_id") ?? ""
  const { resumo, erro, recarregar } = useResumo({ dominioId: dominioId || undefined })

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Visão geral da governança de ativos de IA."
        actions={<NovoAtivoDialog />}
      />

      <div className="max-w-sm">
        <BuscaField
          id="dashboard-dominio"
          label="Domínio"
          fonte={fonteDominios}
          value={dominioId}
          onChange={(id) => setParams(id ? { dominio_id: id } : {}, { replace: true })}
          placeholder="Todos os domínios"
        />
      </div>

      {erro ? (
        <ErroBanner mensagem={erro} onRetry={recarregar} />
      ) : (
        <ResumoCards resumo={resumo} dominioId={dominioId || undefined} />
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <AtivosRecentes dominioId={dominioId || undefined} />
        {!erro && <Pendencias resumo={resumo} dominioId={dominioId || undefined} />}
      </div>

      {!erro && <Distribuicao resumo={resumo} dominioId={dominioId || undefined} />}
    </>
  )
}

const LinhasCarregando = () => (
  <div role="status" className="grid gap-3">
    <span className="sr-only">Carregando...</span>
    {[1, 2, 3].map((i) => (
      <Skeleton key={i} className="h-11 w-full" />
    ))}
  </div>
)

function AtivosRecentes({ dominioId }: { dominioId?: string }) {
  const [ativos, setAtivos] = useState<Ativo[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setErro(null)
    setAtivos(null)
    listarAtivos({ pagina: 1, limite: 5, dominio_id: dominioId }, controller.signal)
      .then((r) => setAtivos(r.dados))
      .catch((e) => {
        if (!controller.signal.aborted) setErro(mensagemDeErroApi(e, "carregar os ativos"))
      })
    return () => controller.abort()
  }, [dominioId, tentativa])

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Ativos recentes</CardTitle>
        <CardDescription>Últimos ativos atualizados no catálogo.</CardDescription>
      </CardHeader>
      <CardContent>
        {erro ? (
          <ErroBanner mensagem={erro} onRetry={() => setTentativa((n) => n + 1)} />
        ) : !ativos ? (
          <LinhasCarregando />
        ) : ativos.length === 0 ? (
          <Empty className="border py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Library />
              </EmptyMedia>
              <EmptyTitle>Nenhum ativo cadastrado</EmptyTitle>
              <EmptyDescription>Os ativos cadastrados aparecerão aqui.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="divide-y">
            {ativos.map((ativo) => (
              <li key={ativo.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link
                    to={`/catalogo-ativos/${ativo.id}`}
                    className="block truncate font-medium hover:underline"
                  >
                    {ativo.nome}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {ativo.dominio.nome} · {ativo.tipo_componente}
                  </p>
                </div>
                <Badge variant={situacaoVariant[ativo.situacao]}>{ativo.situacao}</Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

interface SecaoProps {
  resumo: ResumoDashboard | null
  dominioId?: string
}

function Pendencias({ resumo, dominioId }: SecaoProps) {
  const pendencias = resumo ? listarPendencias(resumo, dominioId) : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pendências</CardTitle>
        <CardDescription>Abra cada uma para ver os ativos.</CardDescription>
      </CardHeader>
      <CardContent>
        {!pendencias ? (
          <LinhasCarregando />
        ) : pendencias.length === 0 ? (
          <Empty className="border py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CheckCircle2 />
              </EmptyMedia>
              <EmptyTitle>Tudo em dia</EmptyTitle>
              <EmptyDescription>Nenhuma pendência no momento.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="divide-y">
            {pendencias.map((p) => (
              <li key={p.rotulo}>
                <Link
                  to={p.to}
                  className="-mx-2 flex items-center gap-2 rounded-md px-2 py-3 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="flex-1">{p.rotulo}</span>
                  <Badge variant="atencao" className="tabular-nums">
                    {p.total}
                  </Badge>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function Distribuicao({ resumo, dominioId: dominio_id }: SecaoProps) {
  // Trilhas conhecidas na ordem de rigor; qualquer outra gravada pela API vem depois.
  const nomesTrilhas = resumo && [
    ...trilhas.filter((t) => resumo.por_trilha[t]),
    ...Object.keys(resumo.por_trilha).filter((t) => !trilhas.includes(t)),
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <BarrasCard
        titulo="Criticidade"
        descricao="Ativos por nível de criticidade."
        vazio="Nenhum ativo cadastrado."
        barras={
          resumo
            ? [
                ...opcoesCriticidade
                  .toReversed()
                  .map((c) => ({
                    id: c.value,
                    rotulo: c.label,
                    total: resumo.por_criticidade[c.value] ?? 0,
                    to: linkCatalogo({ dominio_id, criticidade: c.value }),
                  })),
                {
                  id: "sem",
                  rotulo: "Não classificada",
                  total: resumo.por_criticidade.Nao_Classificada ?? 0,
                },
              ].filter((b) => b.total > 0)
            : undefined
        }
      />
      <BarrasCard
        titulo="Trilha de governança"
        descricao="Ativos com trilha definida."
        vazio="Nenhum ativo com trilha definida."
        barras={nomesTrilhas?.map((t) => ({
          id: t,
          rotulo: t,
          total: resumo!.por_trilha[t],
          to: linkCatalogo({ dominio_id, trilha: t }),
        }))}
      />
      <BarrasCard
        titulo="Domínio"
        descricao="Ativos por área de negócio."
        vazio="Nenhum ativo cadastrado."
        barras={resumo?.por_dominio
          .toSorted((a, b) => b.total - a.total)
          .map((d) => ({
            id: d.dominio_id,
            rotulo: d.nome ?? "Sem nome",
            total: d.total,
            to: linkCatalogo({ dominio_id: d.dominio_id }),
          }))}
      />
    </div>
  )
}
