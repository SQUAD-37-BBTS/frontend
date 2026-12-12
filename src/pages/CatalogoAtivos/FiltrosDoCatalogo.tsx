import { useEffect, useState } from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { X } from "lucide-react"
import { Atalho, Atalhos } from "@/components/common/Atalho"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/contexts/AuthContext"
import { useIsMobile } from "@/hooks/use-mobile"
import { useResumo } from "@/hooks/use-resumo"
import { criticidadeLabel, papelLabel } from "@/lib/ativos"
import { FILTROS_CATALOGO, type FiltroCatalogo, type FiltrosDoEndereco } from "@/lib/catalogo"
import { fonteDominios, fontePessoas, type FonteDeOpcoes } from "@/services/opcoes"
import type { Criticidade, TipoPapel } from "@/types"
import { CamposDeFiltro } from "./CamposDeFiltro"

export const BOTAO_FILTROS = "abrir-filtros"
export const PAINEL_FILTROS = "filtros-do-catalogo"

export const SEM_FILTROS = Object.fromEntries(
  FILTROS_CATALOGO.map((f) => [f, undefined]),
) as FiltrosDoEndereco

/** Texto da etiqueta de cada filtro. Domínio e pessoa mostram o nome do registro. */
const textoDoFiltro: Record<Exclude<FiltroCatalogo, "dominio_id" | "pessoa_id">, (v: string) => string> = {
  situacao: (v) => `Situação: ${v}`,
  criticidade: (v) => `Criticidade: ${criticidadeLabel[v as Criticidade] ?? v}`,
  trilha: (v) => `Trilha: ${v}`,
  usa_cloud: (v) => (v === "true" ? "Usa cloud" : "Não usa cloud"),
  tipo_papel: (v) => `Papel: ${papelLabel[v as TipoPapel] ?? v}`,
  sem_owner: () => "Com Owner",
  sem_questionario: () => "Questionário incompleto",
}

interface Props {
  filtros: FiltrosDoEndereco
  setFiltros: (mudancas: FiltrosDoEndereco) => void
  /** Todos os filtros à vista: painel no computador, folha no celular. */
  aberto: boolean
  onAbertoChange: (aberto: boolean) => void
  /** Ativos na consulta atual. Ausente enquanto ela carrega. */
  total?: number
}

/** Atalhos com contagem, o que está aplicado e, sob demanda, todos os filtros da API. */
export function FiltrosDoCatalogo({ filtros, setFiltros, aberto, onAbertoChange, total }: Props) {
  const { usuario } = useAuth()
  const celular = useIsMobile()
  const { resumo } = useResumo({ dominioId: filtros.dominio_id })
  const pendencias = resumo?.pendencias

  const meus = !!usuario && filtros.pessoa_id === usuario.id
  const semOwner = filtros.sem_owner === "true"
  const semQuestionario = filtros.sem_questionario === "true"
  const rascunho = filtros.situacao === "Rascunho"

  const aplicados = FILTROS_CATALOGO.filter((f) => filtros[f])
  // O que um atalho ligado já mostra não precisa de etiqueta.
  const etiquetas = aplicados.filter(
    (f) =>
      !(
        (f === "pessoa_id" && meus) ||
        (f === "sem_owner" && semOwner) ||
        (f === "sem_questionario" && semQuestionario) ||
        (f === "situacao" && rascunho)
      ),
  )

  // O botão clicado some da tela: o foco segue para o botão dos filtros.
  const devolverFoco = () => document.getElementById(BOTAO_FILTROS)?.focus()
  const remover = (filtro: FiltroCatalogo) => {
    // A API só aplica o papel junto de uma pessoa.
    setFiltros({ [filtro]: undefined, ...(filtro === "pessoa_id" && { tipo_papel: undefined }) })
    devolverFoco()
  }
  const limpar = () => setFiltros(SEM_FILTROS)

  const campos = <CamposDeFiltro filtros={filtros} setFiltros={setFiltros} />

  return (
    <div>
      <div className="grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
        <Atalhos>
          <Atalho
            ligado={meus}
            onClick={() =>
              setFiltros({ pessoa_id: meus ? undefined : usuario?.id, tipo_papel: undefined })
            }
          >
            Meus ativos
          </Atalho>
          <Atalho
            ligado={semOwner}
            total={pendencias?.sem_owner}
            onClick={() => setFiltros({ sem_owner: semOwner ? undefined : "true" })}
          >
            Sem Owner
          </Atalho>
          <Atalho
            ligado={semQuestionario}
            total={pendencias?.sem_questionario}
            onClick={() => setFiltros({ sem_questionario: semQuestionario ? undefined : "true" })}
          >
            Questionário incompleto
          </Atalho>
          <Atalho
            ligado={rascunho}
            total={pendencias?.aguardando_decisao}
            onClick={() => setFiltros({ situacao: rascunho ? undefined : "Rascunho" })}
          >
            Aguardando decisão
          </Atalho>
        </Atalhos>

        {aplicados.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 sm:contents">
            {etiquetas.map((f) =>
              f === "dominio_id" ? (
                <EtiquetaDeRegistro
                  key={f}
                  nome="Domínio"
                  fonte={fonteDominios}
                  id={filtros[f]!}
                  onRemover={() => remover(f)}
                />
              ) : f === "pessoa_id" ? (
                <EtiquetaDeRegistro
                  key={f}
                  nome="Pessoa"
                  fonte={fontePessoas}
                  id={filtros[f]!}
                  onRemover={() => remover(f)}
                />
              ) : (
                <Etiqueta
                  key={f}
                  texto={textoDoFiltro[f](filtros[f]!)}
                  onRemover={() => remover(f)}
                />
              ),
            )}
            <Button
              variant="link"
              className="surgir px-2"
              onClick={() => {
                limpar()
                devolverFoco()
              }}
            >
              Limpar filtros
            </Button>
          </div>
        )}
      </div>

      <Collapsible.Root open={aberto && !celular}>
        <Collapsible.Panel
          id={PAINEL_FILTROS}
          className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-250 data-ending-style:h-0 data-starting-style:h-0"
        >
          <div className="pt-4">
            <div className="rounded-xl bg-sidebar p-6">{campos}</div>
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>

      <Dialog open={aberto && celular} onOpenChange={onAbertoChange}>
        <DialogContent className="overflow-hidden">
          <DialogHeader>
            <DialogTitle>Filtros</DialogTitle>
          </DialogHeader>
          <div className="-mx-5 min-h-0 overflow-y-auto overscroll-contain px-5 py-1">{campos}</div>
          <DialogFooter>
            {aplicados.length > 0 && (
              <Button variant="outline" onClick={limpar}>
                Limpar filtros
              </Button>
            )}
            <Button onClick={() => onAbertoChange(false)}>
              {total === undefined
                ? "Ver ativos"
                : total === 0
                  ? "Nenhum ativo com estes filtros"
                  : `Ver ${total} ativo${total === 1 ? "" : "s"}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** Filtro aplicado. O botão inteiro o remove. */
function Etiqueta({ texto, onRemover }: { texto: string; onRemover: () => void }) {
  return (
    <Button
      variant="secondary"
      aria-label={`Remover filtro ${texto}`}
      className="surgir rounded-full pr-3 pl-4 font-sans font-normal md:h-9"
      onClick={onRemover}
    >
      {texto} <X />
    </Button>
  )
}

interface EtiquetaDeRegistroProps {
  nome: string
  fonte: FonteDeOpcoes<{ nome: string }>
  id: string
  onRemover: () => void
}

/** O endereço guarda só o id: o nome vem da API. */
function EtiquetaDeRegistro({ nome, fonte, id, onRemover }: EtiquetaDeRegistroProps) {
  const [registro, setRegistro] = useState<{ id: string; nome: string } | null>(null)
  useEffect(() => {
    let atual = true
    fonte
      .obter(id)
      .then((o) => atual && setRegistro({ id, nome: o.dados.nome }))
      .catch(() => atual && setRegistro({ id, nome: "não encontrado" }))
    return () => {
      atual = false
    }
  }, [fonte, id])

  return (
    <Etiqueta
      texto={registro?.id === id ? `${nome}: ${registro.nome}` : `${nome}...`}
      onRemover={onRemover}
    />
  )
}
