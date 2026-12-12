import { useEffect, useState } from "react"
import { Link } from "react-router"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Mensagem } from "@/components/common/Mensagem"
import { Secao } from "@/components/common/Secao"
import { Cinturao } from "@/components/marca/Cinturao"
import { Skeleton } from "@/components/ui/skeleton"
import { ABA_DO_PASSO, andamentoDe } from "@/lib/andamento"
import { linkCatalogo } from "@/lib/catalogo"
import { listarAtivos, type FiltrosAtivos } from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import type { Ativo } from "@/types"

const LIMITE = 5

interface ListaDeAtivosProps {
  titulo: string
  filtros: FiltrosAtivos
  vazio: string
  descricaoVazio: string
  /** "passo" diz o que falta e abre direto nele; "situacao" mostra a situação atual. */
  mostrar: "passo" | "situacao"
}

/** Os últimos ativos atualizados de uma consulta do catálogo. */
export function ListaDeAtivos({
  titulo,
  filtros,
  vazio,
  descricaoVazio,
  mostrar,
}: ListaDeAtivosProps) {
  const [ativos, setAtivos] = useState<Ativo[] | null>(null)
  const [total, setTotal] = useState(0)
  const [erro, setErro] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const consulta = JSON.stringify(filtros)

  useEffect(() => {
    const controller = new AbortController()
    setErro(null)
    setAtivos(null)
    listarAtivos({ pagina: 1, limite: LIMITE, ...JSON.parse(consulta) }, controller.signal)
      .then((r) => {
        setAtivos(r.dados)
        setTotal(r.total)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setErro(mensagemDeErroApi(e, "carregar os ativos"))
      })
    return () => controller.abort()
  }, [consulta, tentativa])

  return (
    <Secao
      titulo={titulo}
      acoes={
        total > LIMITE && (
          <Link
            to={linkCatalogo(filtros)}
            viewTransition
            className="rounded-sm text-primary underline decoration-current/35 underline-offset-4 hover:decoration-current"
          >
            Ver os {total}
          </Link>
        )
      }
    >
      {erro ? (
        <ErroBanner mensagem={erro} onRetry={() => setTentativa((n) => n + 1)} />
      ) : !ativos ? (
        <div role="status" className="grid">
          <span className="sr-only">Carregando...</span>
          {Array.from({ length: LIMITE }, (_, i) => (
            <div key={i} className="grid h-16 content-center gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : ativos.length === 0 ? (
        <Mensagem titulo={vazio} className="py-4">
          {descricaoVazio}
        </Mensagem>
      ) : (
        <ul className="surgir -mt-4 divide-y">
          {ativos.map((ativo) => (
            <Linha key={ativo.id} ativo={ativo} mostrar={mostrar} />
          ))}
        </ul>
      )}
    </Secao>
  )
}

function Linha({ ativo, mostrar }: { ativo: Ativo; mostrar: "passo" | "situacao" }) {
  const { acesas, proximo } = andamentoDe(ativo)
  const passo = mostrar === "passo" && proximo
  return (
    <li>
      <Link
        to={`/catalogo-ativos/${ativo.id}${passo ? `?aba=${ABA_DO_PASSO[passo.chave]}` : ""}`}
        state={{ nome: ativo.nome, situacao: ativo.situacao }}
        viewTransition
        className="-mx-3 flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-accent"
      >
        {ativo.situacao === "Descontinuado" ? (
          <span aria-hidden className="w-7 shrink-0 border-t border-input" />
        ) : (
          <Cinturao acesas={acesas} />
        )}
        <span className="grid min-w-0 flex-1">
          <span className="truncate font-medium">{ativo.nome}</span>
          <span className="truncate text-xs text-muted-foreground">
            {passo ? passo.falta : `${ativo.tipo_componente} em ${ativo.dominio.nome}`}
          </span>
        </span>
        {!passo && <span className="shrink-0 text-muted-foreground">{ativo.situacao}</span>}
      </Link>
    </li>
  )
}
