import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router"
import { Archive, Trash2 } from "lucide-react"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { ErroBanner } from "@/components/common/ErroBanner"
import { MenuDeAcoes } from "@/components/common/MenuDeAcoes"
import { Nivel } from "@/components/common/Nivel"
import { Conteudo, PageHeader } from "@/components/common/PageHeader"
import { Secao } from "@/components/common/Secao"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/AuthContext"
import { useTitulo } from "@/hooks/use-titulo"
import { ABA_DO_PASSO, type Aba, type ChavePasso } from "@/lib/andamento"
import { formatarData, situacaoVariant } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { cn } from "@/lib/utils"
import {
  buscarAtivo,
  descontinuarAtivo,
  excluirAtivo,
  listarDecisoes,
} from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import type { AtivoDetalhe, Decisao, SituacaoAtivo } from "@/types"
import { DecisoesCard } from "./detalhe/DecisoesCard"
import { PapeisCard } from "./detalhe/PapeisCard"
import { QuestionarioCard } from "./detalhe/QuestionarioCard"
import { RecomendacaoCard } from "./detalhe/RecomendacaoCard"
import { TopoDoAtivo } from "./detalhe/TopoDoAtivo"
import { TrilhaDialog } from "./detalhe/TrilhaDialog"
import { EditarAtivoDialog } from "./EditarAtivoDialog"

const ABAS: Aba[] = ["geral", "papeis", "questionario", "decisoes"]

type Dialogo = "editar" | "trilha" | "papel" | "decisao" | "descontinuar" | "excluir"

/** O que a lista de onde a pessoa veio já sabia sobre o ativo. */
interface Origem {
  consulta?: string
  nome?: string
  situacao?: SituacaoAtivo
}

const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches

export default function AtivoDetalhePage() {
  const { id = "" } = useParams()
  // Um ativo não herda nada da tela do outro (abas, formulários, respostas).
  return <DetalheDoAtivo key={id} id={id} />
}

function DetalheDoAtivo({ id }: { id: string }) {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const origem = state as Origem | null
  const [params, setParams] = useSearchParams()
  const [ativo, setAtivo] = useState<AtivoDetalhe | null>(null)
  const [decisoes, setDecisoes] = useState<Decisao[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [erroDecisoes, setErroDecisoes] = useState<string | null>(null)
  const [dialogo, setDialogo] = useState<Dialogo | null>(null)
  const [questionarioAlterado, setQuestionarioAlterado] = useState(false)
  const [respondidas, setRespondidas] = useState(0)
  const inicioDasAbas = useRef<HTMLDivElement>(null)
  const nome = ativo?.nome ?? origem?.nome
  useTitulo(nome)

  const carregar = useCallback(
    async (signal?: AbortSignal) => {
      await Promise.all([
        buscarAtivo(id, signal)
          .then((a) => {
            setAtivo(a)
            setErro(null)
          })
          .catch((e) => {
            if (signal?.aborted) return
            const naoExiste = "Este ativo não existe ou foi excluído."
            setErro(mensagemDeErroApi(e, "carregar o ativo", { 400: naoExiste, 404: naoExiste }))
          }),
        listarDecisoes(id, signal)
          .then((d) => {
            setDecisoes(d)
            setErroDecisoes(null)
          })
          .catch((e) => {
            if (!signal?.aborted) setErroDecisoes(mensagemDeErroApi(e, "carregar o histórico"))
          }),
      ])
    },
    [id],
  )

  useEffect(() => {
    const controller = new AbortController()
    void carregar(controller.signal)
    return () => controller.abort()
  }, [carregar])

  const recarregar = () => void carregar()
  const catalogo = `/catalogo-ativos${origem?.consulta ?? ""}`

  if (!ativo && erro) {
    return (
      <Conteudo>
        <PageHeader title={nome ?? "Detalhe do ativo"} />
        <ErroBanner mensagem={erro} onRetry={recarregar} />
        <div>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to={catalogo} viewTransition />}
          >
            Voltar ao catálogo
          </Button>
        </div>
      </Conteudo>
    )
  }

  // Espelha as regras do backend (a API continua sendo a autoridade: 403 se divergir).
  const admin = usuario?.papel_sistema === "Admin"
  const meusPapeis = (ativo?.papel_ativo ?? [])
    .filter((p) => p.pessoa_id === usuario?.id)
    .map((p) => p.tipo_papel)
  const emUso = !!ativo && ativo.situacao !== "Descontinuado"
  const ehOwner = admin || meusPapeis.includes("Owner")
  const podeGerir = emUso && ehOwner
  const podeEditar = emUso && (ehOwner || meusPapeis.includes("Responsavel_Tecnico"))
  // Só dá para excluir sem histórico; enquanto ele não carrega, a ação fica indisponível.
  const podeExcluir = admin && decisoes?.length === 0

  const fechar = () => setDialogo(null)
  const parametro = params.get("aba") as Aba
  const aba = ABAS.includes(parametro) ? parametro : "geral"

  /** Abre a aba e a deixa à vista quando ela já rolou para fora ou veio do topo da página. */
  const abrirAba = (nova: Aba, rolar = false) => {
    setParams(nova === "geral" ? {} : { aba: nova }, {
      replace: true,
      state,
      preventScrollReset: true,
    })
    const inicio = inicioDasAbas.current
    if (inicio && (rolar || inicio.getBoundingClientRect().top < 64)) {
      inicio.scrollIntoView({ behavior: rolar && !semMovimento() ? "smooth" : "instant" })
    }
  }

  /** Leva direto ao que resolve o passo: o diálogo, ou o questionário. */
  const resolver = (passo: ChavePasso) => {
    abrirAba(ABA_DO_PASSO[passo], passo === "questionario")
    if (passo === "owner") setDialogo("papel")
    if (passo === "decisao") setDialogo("decisao")
  }

  const topo = (
    <TopoDoAtivo
      id={id}
      nome={nome}
      situacao={ativo?.situacao ?? origem?.situacao}
      ativo={ativo}
      decisoes={decisoes}
      respondidas={respondidas}
      pode={{ owner: podeGerir, questionario: podeEditar, decisao: podeGerir }}
      catalogo={catalogo}
      onResolver={resolver}
      onAbrirAba={(nova) => abrirAba(nova, true)}
      acoes={
        podeEditar ? (
          <>
            <Button variant="outline" onClick={() => setDialogo("editar")}>
              Editar
            </Button>
            <MenuDeAcoes rotulo="Mais ações do ativo" variant="outline">
              <DropdownMenuItem onClick={() => setDialogo("descontinuar")}>
                <Archive /> Descontinuar
              </DropdownMenuItem>
              {podeExcluir && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setDialogo("excluir")}>
                    <Trash2 /> Excluir
                  </DropdownMenuItem>
                </>
              )}
            </MenuDeAcoes>
          </>
        ) : (
          // Ativo descontinuado: excluir é tudo o que resta a um Admin.
          podeExcluir && (
            <Button variant="outline" onClick={() => setDialogo("excluir")}>
              <Trash2 /> Excluir
            </Button>
          )
        )
      }
    />
  )

  if (!ativo) {
    return (
      <>
        {topo}
        <Carregando />
      </>
    )
  }

  const trilha = ativo.motor_enquadramento

  return (
    <>
      {topo}

      <Tabs value={aba} onValueChange={(v) => abrirAba(v as Aba)} className="gap-0">
        <div ref={inicioDasAbas} className="scroll-mt-16" />
        <div className="sticky top-16 z-20 border-b bg-background">
          <div className="miolo">
            <TabsList aria-label="Seções do ativo" className="-mb-px gap-5 border-none sm:gap-7">
              <TabsTab value="geral">Visão geral</TabsTab>
              <TabsTab value="papeis">
                Papéis <Contagem n={ativo.papel_ativo.length} />
              </TabsTab>
              <TabsTab value="questionario">
                Questionário
                {questionarioAlterado && (
                  <span
                    role="img"
                    aria-label="Alterações não salvas"
                    className="acender size-2 rounded-full bg-tone-atencao-ponto"
                  />
                )}
              </TabsTab>
              <TabsTab value="decisoes">
                Decisões {decisoes && <Contagem n={decisoes.length} />}
              </TabsTab>
            </TabsList>
          </div>
        </div>

        <Conteudo className="gap-x-16 gap-y-12 pb-24 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="min-w-0">
            {erro && (
              <div className="pb-8">
                <ErroBanner mensagem={erro} onRetry={recarregar} />
              </div>
            )}

            <TabsPanel value="geral" className="grid gap-12">
              <RecomendacaoCard
                ativo={ativo}
                podeDecidir={podeGerir}
                onResposta={recarregar}
                versao={`${ativo.papel_ativo.map((p) => p.id).join(",")}|${ativo.contextualizacao_avaliacao?.updated_at ?? ""}`}
              />
              <Secao titulo="Sobre o ativo">
                <dl className="grid max-w-2xl gap-6">
                  <Informacao rotulo="O que é">{ativo.descricao}</Informacao>
                  <Informacao rotulo="Objetivo">{ativo.objetivo}</Informacao>
                </dl>
              </Secao>
              <Secao
                titulo="Trilha de governança"
                acoes={
                  admin &&
                  emUso && (
                    <Button variant="outline" onClick={() => setDialogo("trilha")}>
                      {trilha ? "Alterar" : "Definir trilha"}
                    </Button>
                  )
                }
              >
                {trilha ? (
                  <div className="grid max-w-2xl gap-1.5">
                    <p className="titulo-item">Trilha {trilha.trilha_governanca}</p>
                    {trilha.explicacao_enquadramento && (
                      <p className="text-base break-words whitespace-pre-line">
                        {trilha.explicacao_enquadramento}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Definida em {formatarData(trilha.data_calculo)}.
                    </p>
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    Ainda não definida. Um Admin define a trilha manualmente.
                  </p>
                )}
              </Secao>
            </TabsPanel>

            <TabsPanel value="papeis">
              <PapeisCard
                ativo={ativo}
                podeEditar={podeGerir}
                onChange={recarregar}
                adicionando={dialogo === "papel"}
                onAdicionandoChange={(aberto) => setDialogo(aberto ? "papel" : null)}
              />
            </TabsPanel>

            {/* Continua montado: trocar de aba não descarta respostas ainda não salvas. */}
            <TabsPanel value="questionario" keepMounted>
              <QuestionarioCard
                ativo={ativo}
                podeEditar={podeEditar}
                onChange={recarregar}
                onAlterado={setQuestionarioAlterado}
                onRespondidas={setRespondidas}
              />
            </TabsPanel>

            <TabsPanel value="decisoes">
              <DecisoesCard
                ativo={ativo}
                decisoes={decisoes}
                erro={erroDecisoes}
                podeDecidir={podeGerir}
                onChange={recarregar}
                registrando={dialogo === "decisao"}
                onRegistrandoChange={(aberto) => setDialogo(aberto ? "decisao" : null)}
              />
            </TabsPanel>
          </div>

          {/* No celular, a ficha faz parte da visão geral. */}
          <aside className={cn("lg:sticky lg:top-36 lg:self-start", aba !== "geral" && "max-lg:hidden")}>
            <Secao titulo="Ficha">
              <dl className="grid gap-5 max-lg:grid-cols-2">
                <Informacao rotulo="Situação">
                  <Badge variant={situacaoVariant[ativo.situacao]}>{ativo.situacao}</Badge>
                </Informacao>
                <Informacao rotulo="Criticidade">
                  <Nivel criticidade={ativo.criticidade} className="text-foreground" />
                </Informacao>
                <Informacao rotulo="Trilha">{trilha?.trilha_governanca ?? "Não definida"}</Informacao>
                <Informacao rotulo="Usa cloud">{ativo.usa_cloud ? "Sim" : "Não"}</Informacao>
                <Informacao rotulo="Cadastrado em">{formatarData(ativo.created_at)}</Informacao>
                <Informacao rotulo="Última alteração">{formatarData(ativo.updated_at)}</Informacao>
              </dl>
            </Secao>
          </aside>
        </Conteudo>
      </Tabs>

      <EditarAtivoDialog
        ativo={ativo}
        aberto={dialogo === "editar"}
        onAbertoChange={(aberto) => setDialogo(aberto ? "editar" : null)}
        onSalvo={recarregar}
      />
      <TrilhaDialog
        ativo={ativo}
        aberto={dialogo === "trilha"}
        onAbertoChange={(aberto) => setDialogo(aberto ? "trilha" : null)}
        onSalvo={recarregar}
      />
      <ConfirmarDialog
        aberto={dialogo === "descontinuar"}
        onFechar={fechar}
        titulo="Descontinuar este ativo?"
        descricao={`"${ativo.nome}" passará a ser só para consulta: cadastro, papéis, questionário e decisões não poderão mais ser alterados. Não é possível desfazer.`}
        rotuloConfirmar="Descontinuar"
        destrutivo
        onConfirmar={async () => {
          await descontinuarAtivo(ativo.id)
          avisar("Ativo descontinuado.")
          recarregar()
        }}
      />
      <ConfirmarDialog
        aberto={dialogo === "excluir"}
        onFechar={fechar}
        titulo="Excluir este ativo?"
        descricao={`"${ativo.nome}" será apagado com seus papéis e questionário. A exclusão fica na auditoria e não pode ser desfeita. Se o ativo só saiu de uso, prefira Descontinuar.`}
        rotuloConfirmar="Excluir"
        errosPorStatus={{ 409: "Este ativo já tem decisões registradas. Use Descontinuar." }}
        destrutivo
        onConfirmar={async () => {
          await excluirAtivo(ativo.id)
          avisar("Ativo excluído.")
          void navigate(catalogo, { replace: true })
        }}
      />
    </>
  )
}

function Informacao({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-0.5">
      <dt className="text-xs text-muted-foreground">{rotulo}</dt>
      <dd className="break-words whitespace-pre-line">
        {children || <span className="text-muted-foreground">Não informado</span>}
      </dd>
    </div>
  )
}

/** No celular, sobra espaço só para o nome das abas. */
const Contagem = ({ n }: { n: number }) => (
  <span className="font-sans font-normal text-muted-foreground tabular-nums max-sm:hidden">{n}</span>
)

const Carregando = () => (
  <Conteudo role="status" className="pt-8">
    <span className="sr-only">Carregando...</span>
    <div className="grid max-w-2xl gap-4">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  </Conteudo>
)
