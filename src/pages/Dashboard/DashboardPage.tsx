import { useSearchParams } from "react-router"
import { Barras } from "@/components/common/Barras"
import { Conteudo } from "@/components/common/PageHeader"
import { useAuth } from "@/contexts/AuthContext"
import { useResumo } from "@/hooks/use-resumo"
import { opcoesCriticidade, trilhas } from "@/lib/ativos"
import { linkCatalogo } from "@/lib/catalogo"
import type { ResumoDashboard } from "@/types"
import { ListaDeAtivos } from "./ListaDeAtivos"
import { Panorama } from "./Panorama"

export default function DashboardPage() {
  const { usuario } = useAuth()
  const [params, setParams] = useSearchParams()
  const dominioId = params.get("dominio_id") || undefined
  const { resumo, erro, recarregar } = useResumo({ dominioId })
  // Sem ativos, a página é só o convite para cadastrar o primeiro.
  const vazio = !!resumo && resumo.total === 0 && !dominioId

  return (
    <>
      <Panorama
        resumo={resumo}
        erro={erro}
        onTentar={recarregar}
        dominioId={dominioId}
        onDominio={(id) =>
          setParams(id ? { dominio_id: id } : {}, { replace: true, preventScrollReset: true })
        }
      />

      {!vazio && (
        <Conteudo className="gap-14 pt-10 lg:pt-12">
          <div className="grid gap-x-14 gap-y-14 lg:grid-cols-2">
            <ListaDeAtivos
              titulo="Seus ativos em andamento"
              vazio="Nenhum ativo seu em andamento"
              descricaoVazio="Aparecem aqui os ativos em rascunho em que você é Owner, com o próximo passo de cada um."
              filtros={{
                dominio_id: dominioId,
                pessoa_id: usuario?.id,
                tipo_papel: "Owner",
                situacao: "Rascunho",
              }}
              mostrar="passo"
            />
            <ListaDeAtivos
              titulo="Atualizados recentemente"
              vazio="Nenhum ativo cadastrado"
              descricaoVazio="Os ativos cadastrados aparecerão aqui."
              filtros={{ dominio_id: dominioId }}
              mostrar="situacao"
            />
          </div>
          {!erro && <Distribuicao resumo={resumo} dominioId={dominioId} />}
        </Conteudo>
      )}
    </>
  )
}

function Distribuicao({
  resumo,
  dominioId: dominio_id,
}: {
  resumo: ResumoDashboard | null
  dominioId?: string
}) {
  // Trilhas conhecidas na ordem de rigor; qualquer outra gravada pela API vem depois.
  const nomesTrilhas = resumo && [
    ...trilhas.filter((t) => resumo.por_trilha[t]),
    ...Object.keys(resumo.por_trilha).filter((t) => !trilhas.includes(t)),
  ]

  return (
    <div className="grid gap-x-14 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
      <Barras
        titulo="Criticidade"
        descricao="Ativos por nível"
        vazio="Nenhum ativo cadastrado."
        barras={
          resumo
            ? [
                ...opcoesCriticidade.toReversed().map((c) => ({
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
      <Barras
        titulo="Trilha de governança"
        descricao="Ativos com trilha definida"
        vazio="Nenhum ativo com trilha definida."
        barras={nomesTrilhas?.map((t) => ({
          id: t,
          rotulo: t,
          total: resumo!.por_trilha[t],
          to: linkCatalogo({ dominio_id, trilha: t }),
        }))}
      />
      <Barras
        titulo="Domínio"
        descricao="Ativos por área de negócio"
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
