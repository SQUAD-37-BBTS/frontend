import { useState } from "react"
import { X } from "lucide-react"
import { Link } from "react-router"
import { BuscaField } from "@/components/common/BuscaField"
import { DataTable, type Column } from "@/components/common/DataTable"
import { PageHeader } from "@/components/common/PageHeader"
import { SelectField } from "@/components/common/SelectField"
import { TextoField } from "@/components/common/TextoField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import { formatarData } from "@/lib/ativos"
import { nomeDoRegistro, opcoesTabela, operacaoDe, tabelaLabel } from "@/lib/auditoria"
import { listarAuditoria } from "@/services/adminService"
import { fontePessoas } from "@/services/opcoes"
import type { LogAuditoria } from "@/types"
import { AlteracaoDialog } from "./AlteracaoDialog"

const FILTROS = ["tabela", "usuario_id", "de", "ate"] as const

const operacaoVariant = { Criação: "sucesso", Alteração: "info", Remoção: "perigo" } as const

const columns: Column<LogAuditoria>[] = [
  {
    id: "registro",
    header: "Registro",
    cell: (l) =>
      l.ativo ? (
        <Link to={`/catalogo-ativos/${l.ativo.id}`} className="font-medium hover:underline">
          {l.ativo.nome}
        </Link>
      ) : (
        <span className="font-medium">{nomeDoRegistro(l)}</span>
      ),
  },
  {
    id: "operacao",
    header: "Operação",
    cell: (l) => <Badge variant={operacaoVariant[operacaoDe(l)]}>{operacaoDe(l)}</Badge>,
  },
  {
    id: "tabela",
    header: "Tipo",
    cell: (l) => tabelaLabel[l.tabela_afetada] ?? l.tabela_afetada,
  },
  { id: "usuario", header: "Usuário", cell: (l) => l.pessoa.nome },
  { id: "data", header: "Data", cell: (l) => formatarData(l.data_alteracao) },
]

export default function AuditoriaPage() {
  const lista = useListaPaginada(listarAuditoria, "carregar a auditoria", {
    limite: 50,
    filtros: FILTROS,
  })
  const { filtros, setFiltros } = lista
  const [aberto, setAberto] = useState<LogAuditoria | null>(null)

  return (
    <>
      <PageHeader
        title="Auditoria"
        description="Registro de quem alterou o quê e quando. Visível apenas para Admins."
      />

      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(l) => l.id}
        filtros={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SelectField
              id="filtro-tabela"
              label="Tipo de registro"
              options={opcoesTabela}
              value={filtros.tabela ?? ""}
              onChange={(v) => setFiltros({ tabela: v })}
              opcaoVazia="Todos"
            />
            <BuscaField
              id="filtro-usuario"
              label="Usuário"
              fonte={fontePessoas}
              value={filtros.usuario_id ?? ""}
              onChange={(v) => setFiltros({ usuario_id: v })}
              placeholder="Todos"
            />
            <TextoField
              id="filtro-de"
              label="De"
              type="date"
              max={filtros.ate}
              value={filtros.de ?? ""}
              onChange={(v) => setFiltros({ de: v })}
            />
            <TextoField
              id="filtro-ate"
              label="Até"
              type="date"
              min={filtros.de}
              value={filtros.ate ?? ""}
              onChange={(v) => setFiltros({ ate: v })}
            />
            {lista.filtrando && (
              <Button
                variant="ghost"
                className="justify-self-start"
                onClick={() => setFiltros({ tabela: "", usuario_id: "", de: "", ate: "" })}
              >
                <X /> Limpar filtros
              </Button>
            )}
          </div>
        }
        acoes={(l) => (
          <Button
            variant="outline"
            size="sm"
            aria-label={`Ver detalhes de ${nomeDoRegistro(l)}`}
            onClick={() => setAberto(l)}
          >
            Ver detalhes
          </Button>
        )}
        emptyTitle="Nenhum registro encontrado"
        emptyDescription={lista.filtrando ? "Ajuste os filtros." : undefined}
      />

      <AlteracaoDialog log={aberto} onFechar={() => setAberto(null)} />
    </>
  )
}
