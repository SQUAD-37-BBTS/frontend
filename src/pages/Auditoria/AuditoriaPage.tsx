import { useState } from "react"
import { Link } from "react-router"
import { Atalho, Atalhos } from "@/components/common/Atalho"
import { BuscaField } from "@/components/common/BuscaField"
import { DataTable, type Column } from "@/components/common/DataTable"
import { Conteudo, PageHeader } from "@/components/common/PageHeader"
import { Pessoa } from "@/components/common/Pessoa"
import { SelectField } from "@/components/common/SelectField"
import { TextoField } from "@/components/common/TextoField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import {
  diaDoRegistro,
  horaDoRegistro,
  nomeDoRegistro,
  opcoesTabela,
  operacaoDe,
  tabelaLabel,
} from "@/lib/auditoria"
import { listarAuditoria } from "@/services/adminService"
import { fontePessoas } from "@/services/opcoes"
import type { LogAuditoria } from "@/types"
import { AlteracaoDialog } from "./AlteracaoDialog"

const FILTROS = ["tabela", "usuario_id", "de", "ate"] as const

const operacaoVariant = { Criação: "sucesso", Alteração: "info", Remoção: "perigo" } as const

/** Dia de hoje ou de `dias` atrás, em `AAAA-MM-DD`, no fuso de quem consulta. */
function diaAtras(dias: number) {
  const d = new Date()
  d.setDate(d.getDate() - dias)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-")
}

const periodos = [
  { rotulo: "Hoje", dias: 0 },
  { rotulo: "Últimos 7 dias", dias: 6 },
  { rotulo: "Últimos 30 dias", dias: 29 },
]

const columns: Column<LogAuditoria>[] = [
  {
    id: "registro",
    header: "Registro",
    cell: (l) => (
      <div className="grid gap-0.5">
        {l.ativo ? (
          <Link
            to={`/catalogo-ativos/${l.ativo.id}`}
            state={{ nome: l.ativo.nome }}
            viewTransition
            className="w-fit rounded-sm font-medium underline-offset-4 hover:underline"
          >
            {l.ativo.nome}
          </Link>
        ) : (
          <span className="font-medium">{nomeDoRegistro(l)}</span>
        )}
        <span className="text-xs text-muted-foreground">
          {tabelaLabel[l.tabela_afetada] ?? l.tabela_afetada}
        </span>
      </div>
    ),
  },
  {
    id: "operacao",
    header: "Operação",
    cell: (l) => <Badge variant={operacaoVariant[operacaoDe(l)]}>{operacaoDe(l)}</Badge>,
  },
  { id: "usuario", header: "Usuário", cell: (l) => <Pessoa nome={l.pessoa.nome} /> },
  {
    id: "hora",
    header: "Hora",
    cell: (l) => <span className="tabular-nums">{horaDoRegistro(l)}</span>,
  },
]

export default function AuditoriaPage() {
  const lista = useListaPaginada(listarAuditoria, "carregar a auditoria", {
    limite: 50,
    filtros: FILTROS,
  })
  const { filtros, setFiltros } = lista
  const [aberto, setAberto] = useState<LogAuditoria | null>(null)

  return (
    <Conteudo>
      <PageHeader
        title="Auditoria"
        description="Quem alterou o quê, e quando. Só Admins veem esta página."
      />

      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(l) => l.id}
        grupo={diaDoRegistro}
        filtros={
          <div className="grid gap-5">
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <div className="grid grid-cols-2 gap-x-3 sm:contents">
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
              </div>
            </div>
            <div className="grid gap-2 sm:flex sm:flex-wrap sm:items-center">
              <Atalhos>
                {periodos.map(({ rotulo, dias }) => {
                  const ligado = filtros.de === diaAtras(dias) && !filtros.ate
                  return (
                    <Atalho
                      key={rotulo}
                      ligado={ligado}
                      onClick={() =>
                        setFiltros({ de: ligado ? undefined : diaAtras(dias), ate: undefined })
                      }
                    >
                      {rotulo}
                    </Atalho>
                  )
                })}
              </Atalhos>
              {lista.filtrando && (
                <Button
                  variant="link"
                  className="surgir justify-self-start px-2"
                  onClick={() =>
                    setFiltros({ tabela: "", usuario_id: "", de: "", ate: "" })
                  }
                >
                  Limpar filtros
                </Button>
              )}
            </div>
          </div>
        }
        acoes={(l) => (
          <Button
            variant="ghost"
            className="font-sans font-normal text-primary"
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
    </Conteudo>
  )
}
