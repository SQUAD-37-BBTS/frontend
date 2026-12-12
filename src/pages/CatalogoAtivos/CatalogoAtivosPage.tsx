import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { Link, useLocation, useViewTransitionState } from "react-router"
import { DataTable, type Column } from "@/components/common/DataTable"
import { Nivel } from "@/components/common/Nivel"
import { Conteudo, PageHeader } from "@/components/common/PageHeader"
import { Pessoas } from "@/components/common/Pessoa"
import { Cinturao } from "@/components/marca/Cinturao"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import { andamentoDe, PASSOS } from "@/lib/andamento"
import { FILTROS_CATALOGO } from "@/lib/catalogo"
import { listarAtivos, type FiltrosAtivos } from "@/services/ativosService"
import type { Ativo } from "@/types"
import { BOTAO_FILTROS, FiltrosDoCatalogo, PAINEL_FILTROS, SEM_FILTROS } from "./FiltrosDoCatalogo"
import { NovoAtivoDialog } from "./NovoAtivoDialog"

const nomesDe = (ativo: Ativo, papel: "Owner" | "Steward") =>
  ativo.papel_ativo
    .filter((p) => p.tipo_papel === papel && p.pessoa.ativo !== false)
    .map((p) => p.pessoa.nome)

/**
 * Leva a consulta atual, para o caminho de volta manter busca, filtros e página,
 * e o que o detalhe já pode mostrar enquanto a API não responde.
 */
function NomeDoAtivo({ ativo }: { ativo: Ativo }) {
  const { search } = useLocation()
  const to = `/catalogo-ativos/${ativo.id}`
  const abrindo = useViewTransitionState(to)
  return (
    <span className="grid justify-items-start gap-0.5">
      <Link
        to={to}
        state={{ consulta: search, nome: ativo.nome, situacao: ativo.situacao }}
        viewTransition
        style={{ viewTransitionName: abrindo ? `ativo-${ativo.id}` : undefined }}
        className="rounded-sm font-medium underline-offset-4 group-hover/linha:underline"
      >
        {ativo.nome}
      </Link>
      <span className="text-xs text-muted-foreground">{ativo.tipo_componente}</span>
    </span>
  )
}

/** Situação com os três passos do inventário e o primeiro que falta. */
function Situacao({ ativo }: { ativo: Ativo }) {
  if (ativo.situacao === "Descontinuado") {
    return (
      <span className="inline-flex items-center gap-3 text-muted-foreground">
        <span aria-hidden className="w-7 shrink-0 border-t border-input" />
        Descontinuado
      </span>
    )
  }
  const { feito, acesas, proximo } = andamentoDe(ativo)
  return (
    <span
      className="inline-flex items-center gap-3 md:whitespace-nowrap"
      title={PASSOS.map((p) => `${p.nome}: ${feito[p.chave] ? "feito" : "falta"}`).join("\n")}
    >
      <Cinturao acesas={acesas} />
      <span className="grid">
        {ativo.situacao}
        {proximo && <span className="text-xs text-muted-foreground">{proximo.falta}</span>}
      </span>
    </span>
  )
}

const columns: Column<Ativo>[] = [
  { id: "nome", header: "Nome", cell: (ativo) => <NomeDoAtivo ativo={ativo} /> },
  { id: "situacao", header: "Situação", cell: (ativo) => <Situacao ativo={ativo} /> },
  {
    id: "criticidade",
    header: "Criticidade",
    cell: (ativo) => <Nivel criticidade={ativo.criticidade} />,
  },
  {
    id: "owner",
    header: "Owner",
    cell: (ativo) =>
      ativo.pendencias.includes("sem_owner") ? (
        <Badge variant="perigo">Sem Owner</Badge>
      ) : (
        <Pessoas nomes={nomesDe(ativo, "Owner")} />
      ),
  },
  { id: "dominio", header: "Domínio", cell: (ativo) => ativo.dominio.nome },
  {
    id: "steward",
    header: "Steward",
    cell: (ativo) => <Pessoas nomes={nomesDe(ativo, "Steward")} />,
    ocultarNoCelular: true,
  },
]

// Os filtros vêm do endereço como texto; a API converte "true" e "false".
const buscar = (consulta: object, signal: AbortSignal) =>
  listarAtivos(consulta as FiltrosAtivos, signal)

export default function CatalogoAtivosPage() {
  const lista = useListaPaginada(buscar, "carregar os ativos", { filtros: FILTROS_CATALOGO })
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)
  const aplicados = FILTROS_CATALOGO.filter((f) => lista.filtros[f]).length

  return (
    <Conteudo>
      <PageHeader
        title="Catálogo de ativos"
        description="Os ativos de IA cadastrados, quem responde por eles e o que falta para inventariar cada um."
        actions={<NovoAtivoDialog />}
      />

      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(ativo) => ativo.id}
        linhaAbre
        searchPlaceholder="Pesquisar por nome ou descrição"
        acoesDaBusca={
          <Button
            id={BOTAO_FILTROS}
            variant="outline"
            size="lg"
            className="px-4 text-sm"
            aria-expanded={filtrosAbertos}
            aria-controls={PAINEL_FILTROS}
            onClick={() => setFiltrosAbertos((aberto) => !aberto)}
          >
            <SlidersHorizontal />
            <span className="max-sm:sr-only">Filtros</span>
            {aplicados > 0 && <span className="tabular-nums">({aplicados})</span>}
          </Button>
        }
        filtros={
          <FiltrosDoCatalogo
            filtros={lista.filtros}
            setFiltros={lista.setFiltros}
            aberto={filtrosAbertos}
            onAbertoChange={setFiltrosAbertos}
            total={lista.carregando ? undefined : lista.resultado?.total}
          />
        }
        emptyTitle={lista.filtrando ? "Nenhum ativo encontrado" : "Nenhum ativo cadastrado"}
        emptyDescription={
          lista.filtrando
            ? "Ajuste a busca ou os filtros."
            : "Cadastre o primeiro ativo para vê-lo listado aqui."
        }
        emptyAction={
          lista.filtrando && (
            <Button
              variant="outline"
              onClick={() => {
                lista.setBusca("")
                lista.setFiltros(SEM_FILTROS)
              }}
            >
              Ver todos os ativos
            </Button>
          )
        }
      />
    </Conteudo>
  )
}
