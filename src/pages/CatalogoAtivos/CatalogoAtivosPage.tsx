import { Link, useLocation } from "react-router"
import { DataTable, type Column } from "@/components/common/DataTable"
import { PageHeader } from "@/components/common/PageHeader"
import { Badge } from "@/components/ui/badge"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import { criticidadeLabel, criticidadeVariant, situacaoVariant } from "@/lib/ativos"
import { FILTROS_CATALOGO } from "@/lib/catalogo"
import { listarAtivos, type FiltrosAtivos } from "@/services/ativosService"
import type { Ativo } from "@/types"
import { FiltrosDoCatalogo } from "./FiltrosDoCatalogo"
import { NovoAtivoDialog } from "./NovoAtivoDialog"

const nomesDe = (ativo: Ativo, papel: "Owner" | "Steward") =>
  ativo.papel_ativo
    .filter((p) => p.tipo_papel === papel && p.pessoa.ativo !== false)
    .map((p) => p.pessoa.nome)
    .join(", ")

/** Leva a consulta atual, para "Voltar ao catálogo" manter busca, filtros e página. */
function LinkDoAtivo({ ativo }: { ativo: Ativo }) {
  const { search } = useLocation()
  return (
    <Link
      to={`/catalogo-ativos/${ativo.id}`}
      state={{ consulta: search }}
      className="font-medium hover:underline"
    >
      {ativo.nome}
    </Link>
  )
}

const columns: Column<Ativo>[] = [
  { id: "nome", header: "Nome", cell: (ativo) => <LinkDoAtivo ativo={ativo} /> },
  {
    id: "situacao",
    header: "Situação",
    cell: (ativo) => <Badge variant={situacaoVariant[ativo.situacao]}>{ativo.situacao}</Badge>,
  },
  {
    id: "criticidade",
    header: "Criticidade",
    cell: (ativo) =>
      ativo.criticidade ? (
        <Badge variant={criticidadeVariant[ativo.criticidade]}>
          {criticidadeLabel[ativo.criticidade]}
        </Badge>
      ) : (
        "—"
      ),
  },
  {
    id: "owner",
    header: "Owner",
    cell: (ativo) =>
      ativo.pendencias.includes("sem_owner") ? (
        <Badge variant="perigo">Sem Owner</Badge>
      ) : (
        nomesDe(ativo, "Owner") || "—"
      ),
  },
  { id: "dominio", header: "Domínio", cell: (ativo) => ativo.dominio.nome },
  {
    id: "tipo",
    header: "Tipo",
    cell: (ativo) => ativo.tipo_componente,
    ocultarNoCelular: true,
  },
  {
    id: "steward",
    header: "Steward",
    cell: (ativo) => nomesDe(ativo, "Steward") || "—",
    ocultarNoCelular: true,
  },
]

// Os filtros vêm do endereço como texto; a API converte "true" e "false".
const buscar = (consulta: object, signal: AbortSignal) =>
  listarAtivos(consulta as FiltrosAtivos, signal)

export default function CatalogoAtivosPage() {
  const lista = useListaPaginada(buscar, "carregar os ativos", { filtros: FILTROS_CATALOGO })

  return (
    <>
      <PageHeader
        title="Catálogo de ativos"
        description="Gerenciamento, classificação e governança de modelos e soluções de IA."
        actions={<NovoAtivoDialog />}
      />

      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(ativo) => ativo.id}
        searchPlaceholder="Pesquisar por nome ou descrição"
        filtros={<FiltrosDoCatalogo filtros={lista.filtros} setFiltros={lista.setFiltros} />}
        emptyTitle={lista.filtrando ? "Nenhum ativo encontrado" : "Nenhum ativo cadastrado"}
        emptyDescription={
          lista.filtrando
            ? "Ajuste a busca ou os filtros."
            : "Cadastre o primeiro ativo para vê-lo listado aqui."
        }
      />
    </>
  )
}
