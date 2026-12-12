import { Fragment, useState, type MouseEvent, type ReactNode } from "react"
import { Columns3, Search, X } from "lucide-react"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Mensagem } from "@/components/common/Mensagem"
import { Paginacao } from "@/components/common/Paginacao"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  emptyAction?: ReactNode
  /** Botões de cada linha. */
  acoes?: (item: T) => ReactNode
  /** Botões ao lado da busca. */
  acoesDaBusca?: ReactNode
  /** Campos de filtro, abaixo da busca. */
  filtros?: ReactNode
  /** Clicar em qualquer ponto da linha abre o link da primeira coluna. */
  linhaAbre?: boolean
  /** Título acima das linhas vizinhas com o mesmo texto (ex.: o dia). */
  grupo?: (item: T) => string
}

// Quase a altura da lista pronta: voltar a ela devolve a posição da rolagem.
const LINHAS_CARREGANDO = 12

/** Repassa o clique ao link da linha, com Ctrl/Shift para abrir em outra aba. */
function abrirLinha(evento: MouseEvent<HTMLElement>) {
  if ((evento.target as Element).closest("a, button") || getSelection()?.toString()) return
  const { ctrlKey, metaKey, shiftKey } = evento
  evento.currentTarget
    .querySelector("a")
    ?.dispatchEvent(
      new window.MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey, metaKey, shiftKey }),
    )
}

export function DataTable<T>({
  lista,
  columns,
  getRowId,
  searchPlaceholder,
  emptyTitle,
  emptyDescription,
  emptyAction,
  acoes,
  acoesDaBusca,
  filtros,
  linhaAbre,
  grupo,
}: DataTableProps<T>) {
  const celular = useIsMobile()
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const visible = columns.filter((col) => !hidden.has(col.id))
  const { resultado, carregando, erro } = lista

  // Com erro, os dados anteriores não correspondem mais à consulta da tela.
  const data = erro ? [] : (resultado?.dados ?? [])
  const primeiraCarga = carregando && !resultado
  const vazia = !carregando && !erro && data.length === 0
  const linha = linhaAbre ? { onClick: abrirLinha } : undefined
  /** Título do grupo, só na primeira linha dele. */
  const inicioDeGrupo = (i: number) => {
    const titulo = grupo?.(data[i])
    return i > 0 && titulo === grupo?.(data[i - 1]) ? undefined : titulo
  }

  const toggleColumn = (id: string, show: boolean) =>
    setHidden((prev) => {
      const next = new Set(prev)
      if (show) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="grid min-w-0 gap-4">
      {(searchPlaceholder || acoesDaBusca) && (
        <div className="flex gap-2">
          {searchPlaceholder && (
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label={searchPlaceholder}
                value={lista.busca}
                onChange={(e) => lista.setBusca(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-12 pr-12 pl-11 text-ellipsis md:h-12 md:text-base"
              />
              {lista.busca && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Limpar busca"
                  className="absolute inset-y-0 right-2 my-auto"
                  onClick={() => lista.setBusca("")}
                >
                  <X />
                </Button>
              )}
            </div>
          )}
          {acoesDaBusca}
        </div>
      )}
      {filtros}

      {erro ? (
        <ErroBanner mensagem={erro} onRetry={lista.recarregar} />
      ) : (
        <div className="grid min-w-0 gap-1">
          <div className="flex min-h-9 items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground" aria-live="polite">
              Total:{" "}
              <strong className="font-medium text-foreground tabular-nums">
                {resultado ? resultado.total : "—"}
              </strong>
            </span>
            {!celular && !vazia && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="sm" className="-mr-3" />}
                >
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

          <div
            aria-busy={carregando}
            className={cn(
              "min-w-0 transition-opacity",
              // Só escurece se a resposta demorar.
              carregando && !primeiraCarga && "opacity-50 delay-200",
              primeiraCarga && "[mask-image:linear-gradient(#000,transparent_36rem)]",
            )}
          >
            {primeiraCarga && <span className="sr-only">Carregando...</span>}
            {vazia ? (
              <Mensagem titulo={emptyTitle} acao={emptyAction} className="border-t">
                {emptyDescription}
              </Mensagem>
            ) : celular ? (
              <ul className="divide-y border-t">
                {primeiraCarga
                  ? Array.from({ length: LINHAS_CARREGANDO }, (_, i) => (
                      <li key={i} className="grid h-40 content-start gap-3 py-5">
                        <Skeleton className="h-5 w-2/3" />
                        <Skeleton className="h-4 w-full" />
                      </li>
                    ))
                  : data.map((item, i) => (
                      <Cartao
                        key={getRowId(item)}
                        grupo={inicioDeGrupo(i)}
                        item={item}
                        columns={columns}
                        acoes={acoes?.(item)}
                        linha={linha}
                      />
                    ))}
              </ul>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    {visible.map((col) => (
                      <TableHead key={col.id}>{col.header}</TableHead>
                    ))}
                    {acoes && (
                      <TableHead className="w-0">
                        <span className="sr-only">Ações</span>
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {primeiraCarga
                    ? Array.from({ length: LINHAS_CARREGANDO }, (_, i) => (
                        <TableRow key={i} className="pointer-events-none">
                          {visible.map((col, c) => (
                            <TableCell key={col.id}>
                              <Skeleton className={cn("h-4", c === 0 ? "w-48" : "w-24")} />
                            </TableCell>
                          ))}
                          {acoes && <TableCell />}
                        </TableRow>
                      ))
                    : data.map((item, i) => {
                        const titulo = inicioDeGrupo(i)
                        return (
                          <Fragment key={getRowId(item)}>
                            {titulo && (
                              <tr>
                                <th
                                  scope="rowgroup"
                                  colSpan={visible.length + (acoes ? 1 : 0)}
                                  className={cn(
                                    "titulo-item px-3 pb-1 text-left first-letter:uppercase",
                                    i === 0 ? "pt-5" : "pt-9",
                                  )}
                                >
                                  {titulo}
                                </th>
                              </tr>
                            )}
                            <TableRow className={cn(linhaAbre && "cursor-pointer")} {...linha}>
                              {visible.map((col) => (
                                <TableCell key={col.id}>{col.cell(item)}</TableCell>
                              ))}
                              {acoes && (
                                <TableCell className="py-1 text-right whitespace-nowrap">
                                  {acoes(item)}
                                </TableCell>
                              )}
                            </TableRow>
                          </Fragment>
                        )
                      })}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      )}

      {!erro && (
        <Paginacao
          pagina={lista.pagina}
          limite={lista.limite}
          total={resultado?.total ?? 0}
          desabilitado={carregando}
          onChange={lista.setPagina}
        />
      )}
    </div>
  )
}

/** Uma linha da tabela em telas estreitas: nada fica escondido à direita. */
function Cartao<T>({
  grupo,
  item,
  columns: [titulo, ...demais],
  acoes,
  linha,
}: {
  grupo?: string
  item: T
  columns: Column<T>[]
  acoes?: ReactNode
  linha?: { onClick: (evento: MouseEvent<HTMLElement>) => void }
}) {
  return (
    <li className="grid gap-4 py-5" {...linha}>
      {grupo && <h2 className="titulo-item first-letter:uppercase">{grupo}</h2>}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 text-base break-words">{titulo.cell(item)}</div>
        {acoes && <div className="-my-1.5 -mr-2 shrink-0">{acoes}</div>}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {demais
          .filter((col) => !col.ocultarNoCelular)
          .map((col) => (
            <div key={col.id} className="grid min-w-0 content-start gap-0.5">
              <dt className="text-xs text-muted-foreground">{col.header}</dt>
              <dd className="min-w-0 break-words">{col.cell(item)}</dd>
            </div>
          ))}
      </dl>
    </li>
  )
}
