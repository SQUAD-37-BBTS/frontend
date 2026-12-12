import { useState, type ReactNode } from "react"
import { Columns3, Inbox, Search } from "lucide-react"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Paginacao } from "@/components/common/Paginacao"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ListaPaginada } from "@/hooks/use-lista-paginada"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import type { Pagina } from "@/types"

export interface Column<T> {
  id: string
  header: string
  cell: (item: T) => ReactNode
  /** Fica de fora do cartão exibido no celular. */
  ocultarNoCelular?: boolean
}

interface DataTableProps<T> {
  /** Retorno de `useListaPaginada`: dados, busca, página, carregamento e erro. */
  lista: Omit<ListaPaginada, "resultado"> & { resultado: Pagina<T> | null }
  /** A primeira coluna identifica o registro: vira o título do cartão no celular. */
  columns: Column<T>[]
  getRowId: (item: T) => string
  /** Sem ele, a tabela não mostra o campo de busca. */
  searchPlaceholder?: string
  emptyTitle: string
  emptyDescription?: string
  /** Botões de cada linha. */
  acoes?: (item: T) => ReactNode
  /** Campos de filtro, abaixo da busca. */
  filtros?: ReactNode
}

const LINHAS_CARREGANDO = 5

export function DataTable<T>({
  lista,
  columns,
  getRowId,
  searchPlaceholder,
  emptyTitle,
  emptyDescription,
  acoes,
  filtros,
}: DataTableProps<T>) {
  const celular = useIsMobile()
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const visible = columns.filter((col) => !hidden.has(col.id))
  const { resultado, carregando, erro } = lista

  // Com erro, os dados anteriores não correspondem mais à consulta da tela.
  const data = erro ? [] : (resultado?.dados ?? [])
  const primeiraCarga = carregando && !resultado
  const vazia = !carregando && !erro && data.length === 0

  const toggleColumn = (id: string, show: boolean) =>
    setHidden((prev) => {
      const next = new Set(prev)
      if (show) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <>
      <Card className="gap-0 py-0">
        <div className="grid gap-4 border-b p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {searchPlaceholder && (
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  aria-label={searchPlaceholder}
                  value={lista.busca}
                  onChange={(e) => lista.setBusca(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="pl-8"
                />
              </div>
            )}
            <div className="flex items-center justify-between gap-3 sm:ml-auto sm:justify-end">
              <span className="text-xs text-muted-foreground" aria-live="polite">
                Total:{" "}
                <strong className="text-foreground tabular-nums">
                  {erro || !resultado ? "—" : resultado.total}
                </strong>
              </span>
              {!celular && (
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="outline" />}>
                    <Columns3 /> Colunas
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-auto">
                    {columns.map((col) => (
                      <DropdownMenuCheckboxItem
                        key={col.id}
                        checked={!hidden.has(col.id)}
                        onCheckedChange={(checked) => toggleColumn(col.id, checked)}
                      >
                        {col.header}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
          {filtros}
        </div>

        {erro && (
          <div className="p-4">
            <ErroBanner mensagem={erro} onRetry={lista.recarregar} />
          </div>
        )}

        <div
          aria-busy={carregando}
          className={cn("transition-opacity", carregando && !primeiraCarga && "opacity-60")}
        >
          {primeiraCarga && <span className="sr-only">Carregando...</span>}
          {celular ? (
            <ul className="divide-y">
              {primeiraCarga
                ? Array.from({ length: LINHAS_CARREGANDO }, (_, i) => (
                    <li key={i} className="grid gap-2 p-4">
                      <Skeleton className="h-5 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                    </li>
                  ))
                : data.map((item) => (
                    <Cartao
                      key={getRowId(item)}
                      item={item}
                      columns={columns}
                      acoes={acoes?.(item)}
                    />
                  ))}
            </ul>
          ) : (
            !vazia &&
            !erro && (
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent">
                    {visible.map((col) => (
                      <TableHead
                        key={col.id}
                        className="px-4 text-xs font-medium tracking-wider text-muted-foreground uppercase"
                      >
                        {col.header}
                      </TableHead>
                    ))}
                    {acoes && (
                      <TableHead className="w-0 px-4">
                        <span className="sr-only">Ações</span>
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {primeiraCarga
                    ? Array.from({ length: LINHAS_CARREGANDO }, (_, i) => (
                        <TableRow key={i} className="hover:bg-transparent">
                          {visible.map((col) => (
                            <TableCell key={col.id} className="px-4 py-3">
                              <Skeleton className="h-5 w-full max-w-40" />
                            </TableCell>
                          ))}
                          {acoes && <TableCell />}
                        </TableRow>
                      ))
                    : data.map((item) => (
                        <TableRow key={getRowId(item)}>
                          {visible.map((col) => (
                            <TableCell key={col.id} className="px-4 py-3">
                              {col.cell(item)}
                            </TableCell>
                          ))}
                          {acoes && (
                            <TableCell className="px-4 py-1 text-right">{acoes(item)}</TableCell>
                          )}
                        </TableRow>
                      ))}
                </TableBody>
              </Table>
            )
          )}
        </div>

        {vazia && (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox />
              </EmptyMedia>
              <EmptyTitle>{emptyTitle}</EmptyTitle>
              {emptyDescription && <EmptyDescription>{emptyDescription}</EmptyDescription>}
            </EmptyHeader>
          </Empty>
        )}
      </Card>

      {!erro && (
        <Paginacao
          pagina={lista.pagina}
          limite={lista.limite}
          total={resultado?.total ?? 0}
          desabilitado={carregando}
          onChange={lista.setPagina}
        />
      )}
    </>
  )
}

/** Uma linha da tabela em telas estreitas: nada fica escondido à direita. */
function Cartao<T>({
  item,
  columns: [titulo, ...demais],
  acoes,
}: {
  item: T
  columns: Column<T>[]
  acoes?: ReactNode
}) {
  return (
    <li className="grid gap-3 p-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 pt-1 text-base break-words">{titulo.cell(item)}</div>
        {acoes}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {demais
          .filter((col) => !col.ocultarNoCelular)
          .map((col) => (
            <div key={col.id} className="grid min-w-0 content-start gap-1">
              <dt className="text-xs text-muted-foreground">{col.header}</dt>
              <dd className="break-words">{col.cell(item)}</dd>
            </div>
          ))}
      </dl>
    </li>
  )
}
