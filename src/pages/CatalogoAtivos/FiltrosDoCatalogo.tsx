import { useState, type ReactNode } from "react"
import { SlidersHorizontal, X } from "lucide-react"
import { BuscaField } from "@/components/common/BuscaField"
import { SelectField } from "@/components/common/SelectField"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useResumo } from "@/hooks/use-resumo"
import { opcoesCriticidade, opcoesPapel, opcoesSituacao, trilhas } from "@/lib/ativos"
import { FILTROS_CATALOGO } from "@/lib/catalogo"
import { cn } from "@/lib/utils"
import { fonteDominios, fontePessoas } from "@/services/opcoes"

type Filtro = (typeof FILTROS_CATALOGO)[number]
type Filtros = Partial<Record<Filtro, string>>

const opcoesCloud = [
  { value: "true", label: "Usa cloud" },
  { value: "false", label: "Não usa cloud" },
]

const opcoesTrilha = trilhas.map((t) => ({ value: t, label: t }))

interface Props {
  filtros: Filtros
  setFiltros: (mudancas: Filtros) => void
}

/** Atalhos com contagem e, sob demanda, todos os filtros da API. */
export function FiltrosDoCatalogo({ filtros, setFiltros }: Props) {
  const { usuario } = useAuth()
  const { resumo } = useResumo({ dominioId: filtros.dominio_id })
  const pendencias = resumo?.pendencias
  const aplicados = FILTROS_CATALOGO.filter((f) => filtros[f])
  const meus = !!usuario && filtros.pessoa_id === usuario.id

  // Quem chega por um link vê o que está filtrado, mesmo fora dos atalhos.
  const [aberto, setAberto] = useState(() =>
    aplicados.some(
      (f) =>
        !(
          f === "sem_owner" ||
          f === "sem_questionario" ||
          (f === "situacao" && filtros.situacao === "Rascunho") ||
          (f === "pessoa_id" && meus)
        ),
    ),
  )

  /** Liga o filtro, ou desliga se já estava ligado. */
  const alternar = (filtro: Filtro, valor: string) =>
    setFiltros({ [filtro]: filtros[filtro] === valor ? undefined : valor })

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Atalho
          ligado={meus}
          onClick={() =>
            setFiltros({ pessoa_id: meus ? undefined : usuario?.id, tipo_papel: undefined })
          }
        >
          Meus ativos
        </Atalho>
        <Atalho
          ligado={filtros.sem_owner === "true"}
          total={pendencias?.sem_owner}
          onClick={() => alternar("sem_owner", "true")}
        >
          Sem Owner
        </Atalho>
        <Atalho
          ligado={filtros.sem_questionario === "true"}
          total={pendencias?.sem_questionario}
          onClick={() => alternar("sem_questionario", "true")}
        >
          Questionário incompleto
        </Atalho>
        <Atalho
          ligado={filtros.situacao === "Rascunho"}
          total={pendencias?.aguardando_decisao}
          onClick={() => alternar("situacao", "Rascunho")}
        >
          Aguardando decisão
        </Atalho>

        <div className="flex items-center gap-1 sm:ml-auto">
          {aplicados.length > 0 && (
            <Button
              variant="ghost"
              onClick={() =>
                setFiltros(Object.fromEntries(FILTROS_CATALOGO.map((f) => [f, undefined])) as Filtros)
              }
            >
              <X /> Limpar filtros
            </Button>
          )}
          <Button
            variant="outline"
            aria-expanded={aberto}
            aria-controls="filtros-do-catalogo"
            onClick={() => setAberto((a) => !a)}
          >
            <SlidersHorizontal /> Filtros{aplicados.length > 0 && ` (${aplicados.length})`}
          </Button>
        </div>
      </div>

      {aberto && (
        <div id="filtros-do-catalogo" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <BuscaField
            id="filtro-dominio"
            label="Domínio"
            fonte={fonteDominios}
            value={filtros.dominio_id ?? ""}
            onChange={(v) => setFiltros({ dominio_id: v })}
            placeholder="Todos"
          />
          <SelectField
            id="filtro-situacao"
            label="Situação"
            options={opcoesSituacao}
            value={filtros.situacao ?? ""}
            onChange={(v) => setFiltros({ situacao: v })}
            opcaoVazia="Todas"
          />
          <SelectField
            id="filtro-criticidade"
            label="Criticidade"
            options={opcoesCriticidade}
            value={filtros.criticidade ?? ""}
            onChange={(v) => setFiltros({ criticidade: v })}
            opcaoVazia="Todas"
          />
          <SelectField
            id="filtro-trilha"
            label="Trilha de governança"
            options={opcoesTrilha}
            value={filtros.trilha ?? ""}
            onChange={(v) => setFiltros({ trilha: v })}
            opcaoVazia="Todas"
          />
          <BuscaField
            id="filtro-pessoa"
            label="Pessoa"
            fonte={fontePessoas}
            value={filtros.pessoa_id ?? ""}
            // A API só aplica o papel junto de uma pessoa.
            onChange={(v) => setFiltros({ pessoa_id: v, ...(!v && { tipo_papel: undefined }) })}
            placeholder="Qualquer pessoa"
          />
          <SelectField
            id="filtro-papel"
            label="Papel da pessoa"
            options={opcoesPapel}
            value={filtros.tipo_papel ?? ""}
            onChange={(v) => setFiltros({ tipo_papel: v })}
            opcaoVazia={filtros.pessoa_id ? "Qualquer papel" : "Escolha uma pessoa antes"}
            disabled={!filtros.pessoa_id}
          />
          <SelectField
            id="filtro-cloud"
            label="Cloud"
            options={opcoesCloud}
            value={filtros.usa_cloud ?? ""}
            onChange={(v) => setFiltros({ usa_cloud: v })}
            opcaoVazia="Todos"
          />
        </div>
      )}
    </div>
  )
}

interface AtalhoProps {
  ligado: boolean
  total?: number
  onClick: () => void
  children: ReactNode
}

function Atalho({ ligado, total, onClick, children }: AtalhoProps) {
  return (
    <button
      type="button"
      aria-pressed={ligado}
      onClick={onClick}
      className={cn(
        "flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:h-8",
        ligado
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
          : "bg-background hover:bg-muted",
      )}
    >
      {children}
      {total !== undefined && (
        <span className={cn("tabular-nums", !ligado && "text-muted-foreground")}>{total}</span>
      )}
    </button>
  )
}
