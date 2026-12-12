import { useCallback, useEffect, useState, type ReactNode } from "react"
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router"
import { Archive, ArrowLeft, Pencil, Route, Trash2 } from "lucide-react"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { ErroBanner } from "@/components/common/ErroBanner"
import { MenuDeAcoes } from "@/components/common/MenuDeAcoes"
import { PageHeader } from "@/components/common/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/AuthContext"
import { useTitulo } from "@/hooks/use-titulo"
import { criticidadeLabel, criticidadeVariant, formatarData, situacaoVariant } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import {
  buscarAtivo,
  descontinuarAtivo,
  excluirAtivo,
  listarDecisoes,
} from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import type { AtivoDetalhe, Decisao } from "@/types"
import { DecisoesCard } from "./detalhe/DecisoesCard"
import { PapeisCard } from "./detalhe/PapeisCard"
import { ProgressoDoAtivo, type Aba } from "./detalhe/ProgressoDoAtivo"
import { QuestionarioCard } from "./detalhe/QuestionarioCard"
import { RecomendacaoCard } from "./detalhe/RecomendacaoCard"
import { TrilhaDialog } from "./detalhe/TrilhaDialog"
import { EditarAtivoDialog } from "./EditarAtivoDialog"

const ABAS: Aba[] = ["geral", "papeis", "questionario", "decisoes"]

function Informacao({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-1">
      <dt className="text-xs text-muted-foreground">{rotulo}</dt>
      <dd className="text-sm break-words whitespace-pre-line">{children || "—"}</dd>
    </div>
  )
}

export default function AtivoDetalhePage() {
  const { id = "" } = useParams()
  // Um ativo não herda nada da tela do outro (abas, formulários, respostas).
  return <DetalheDoAtivo key={id} id={id} />
}

function DetalheDoAtivo({ id }: { id: string }) {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const [ativo, setAtivo] = useState<AtivoDetalhe | null>(null)
  const [decisoes, setDecisoes] = useState<Decisao[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [erroDecisoes, setErroDecisoes] = useState<string | null>(null)
  const [dialogo, setDialogo] = useState<"editar" | "trilha" | "descontinuar" | "excluir" | null>(
    null,
  )
  const [questionarioAlterado, setQuestionarioAlterado] = useState(false)
  useTitulo(ativo?.nome)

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

  const consulta = (state as { consulta?: string } | null)?.consulta ?? ""
  const catalogo = `/catalogo-ativos${consulta}`
  const voltar = (
    <Button variant="outline" nativeButton={false} render={<Link to={catalogo} />}>
      <ArrowLeft /> Voltar ao catálogo
    </Button>
  )

  if (!ativo) {
    return (
      <>
        <PageHeader title="Detalhe do ativo" actions={voltar} />
        {erro ? <ErroBanner mensagem={erro} onRetry={() => void carregar()} /> : <Carregando />}
      </>
    )
  }

  // Espelha as regras do backend (a API continua sendo a autoridade: 403 se divergir).
  const admin = usuario?.papel_sistema === "Admin"
  const meusPapeis = ativo.papel_ativo
    .filter((p) => p.pessoa_id === usuario?.id)
    .map((p) => p.tipo_papel)
  const emUso = ativo.situacao !== "Descontinuado"
  const ehOwner = admin || meusPapeis.includes("Owner")
  const podeGerir = emUso && ehOwner
  const podeEditar = emUso && (ehOwner || meusPapeis.includes("Responsavel_Tecnico"))
  // Só dá para excluir sem histórico; enquanto ele não carrega, a ação fica indisponível.
  const podeExcluir = admin && decisoes?.length === 0

  const recarregar = () => void carregar()
  const fechar = () => setDialogo(null)
  const parametro = params.get("aba") as Aba
  const aba = ABAS.includes(parametro) ? parametro : "geral"
  const abrirAba = (nova: Aba) =>
    setParams(nova === "geral" ? {} : { aba: nova }, { replace: true, state })
  const trilha = ativo.motor_enquadramento

  return (
    <>
      <PageHeader
        title={ativo.nome}
        description={`${ativo.dominio.nome} · ${ativo.tipo_componente}`}
        actions={
          <>
            {voltar}
            {podeEditar && (
              <Button onClick={() => setDialogo("editar")}>
                <Pencil /> Editar
              </Button>
            )}
            {(podeEditar || podeExcluir) && (
              <MenuDeAcoes rotulo="Mais ações do ativo">
                {podeEditar && (
                  <DropdownMenuItem onClick={() => setDialogo("descontinuar")}>
                    <Archive /> Descontinuar
                  </DropdownMenuItem>
                )}
                {podeEditar && podeExcluir && <DropdownMenuSeparator />}
                {podeExcluir && (
                  <DropdownMenuItem variant="destructive" onClick={() => setDialogo("excluir")}>
                    <Trash2 /> Excluir
                  </DropdownMenuItem>
                )}
              </MenuDeAcoes>
            )}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={situacaoVariant[ativo.situacao]}>{ativo.situacao}</Badge>
        {ativo.criticidade && (
          <Badge variant={criticidadeVariant[ativo.criticidade]}>
            Criticidade {criticidadeLabel[ativo.criticidade].toLowerCase()}
          </Badge>
        )}
        {trilha && <Badge variant="outline">Trilha {trilha.trilha_governanca}</Badge>}
        {ativo.pendencias.includes("sem_owner") && <Badge variant="perigo">Sem Owner</Badge>}
      </div>

      {erro && <ErroBanner mensagem={erro} onRetry={recarregar} />}

      {emUso ? (
        <ProgressoDoAtivo ativo={ativo} aba={aba} onAbrirAba={abrirAba} />
      ) : (
        <p className="rounded-lg border bg-muted/50 p-3 text-sm">
          Este ativo foi descontinuado e está disponível só para consulta.
        </p>
      )}

      <Tabs value={aba} onValueChange={(v) => abrirAba(v as Aba)}>
        <TabsList aria-label="Seções do ativo">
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
                className="size-2 rounded-full bg-tone-atencao"
              />
            )}
          </TabsTab>
          <TabsTab value="decisoes">
            Decisões {decisoes && <Contagem n={decisoes.length} />}
          </TabsTab>
        </TabsList>

        <TabsPanel value="geral" className="grid gap-4">
          <RecomendacaoCard
            ativo={ativo}
            podeDecidir={podeGerir}
            onResposta={recarregar}
            versao={`${ativo.papel_ativo.map((p) => p.id).join(",")}|${ativo.contextualizacao_avaliacao?.updated_at ?? ""}`}
          />
          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
              <CardDescription>
                Cadastrado em {formatarData(ativo.created_at)}. Última alteração em{" "}
                {formatarData(ativo.updated_at)}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                <Informacao rotulo="Descrição">{ativo.descricao}</Informacao>
                <Informacao rotulo="Objetivo">{ativo.objetivo}</Informacao>
                <Informacao rotulo="Criticidade">
                  {ativo.criticidade ? criticidadeLabel[ativo.criticidade] : "Não classificada"}
                </Informacao>
                <Informacao rotulo="Usa cloud">{ativo.usa_cloud ? "Sim" : "Não"}</Informacao>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Trilha de governança</CardTitle>
              <CardDescription>
                {trilha
                  ? `Definida em ${formatarData(trilha.data_calculo)}.`
                  : "Ainda não definida. Um Admin define a trilha manualmente."}
              </CardDescription>
              {admin && emUso && (
                <CardAction>
                  <Button variant="outline" onClick={() => setDialogo("trilha")}>
                    <Route /> {trilha ? "Alterar" : "Definir trilha"}
                  </Button>
                </CardAction>
              )}
            </CardHeader>
            {trilha && (
              <CardContent>
                <dl className="grid gap-4 sm:grid-cols-2">
                  <Informacao rotulo="Trilha">{trilha.trilha_governanca}</Informacao>
                  <Informacao rotulo="Explicação">{trilha.explicacao_enquadramento}</Informacao>
                </dl>
              </CardContent>
            )}
          </Card>
        </TabsPanel>

        <TabsPanel value="papeis">
          <PapeisCard ativo={ativo} podeEditar={podeGerir} onChange={recarregar} />
        </TabsPanel>

        {/* Continua montado: trocar de aba não descarta respostas ainda não salvas. */}
        <TabsPanel value="questionario" keepMounted>
          <QuestionarioCard
            ativo={ativo}
            podeEditar={podeEditar}
            onChange={recarregar}
            onAlterado={setQuestionarioAlterado}
          />
        </TabsPanel>

        <TabsPanel value="decisoes">
          <DecisoesCard
            ativo={ativo}
            decisoes={decisoes}
            erro={erroDecisoes}
            podeDecidir={podeGerir}
            onChange={recarregar}
          />
        </TabsPanel>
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

const Contagem = ({ n }: { n: number }) => (
  <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground tabular-nums">{n}</span>
)

const Carregando = () => (
  <div role="status" className="grid gap-4">
    <span className="sr-only">Carregando...</span>
    <Skeleton className="h-24 w-full" />
    <Skeleton className="h-10 w-full max-w-md" />
    <Skeleton className="h-56 w-full" />
  </div>
)
