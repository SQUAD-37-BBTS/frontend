import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { isAxiosError, isCancel } from "axios"
import { Sparkles, X } from "lucide-react"
import { Link } from "react-router"
import { BuscaField } from "@/components/common/BuscaField"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Secao } from "@/components/common/Secao"
import { Carregando } from "@/components/marca/Cinturao"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/contexts/AuthContext"
import { useFormulario } from "@/hooks/use-formulario"
import { formatarData, formatarDia, situacaoModeloLabel, situacaoModeloVariant } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { PERGUNTAS, type Chave } from "@/lib/questionario"
import { cn } from "@/lib/utils"
import { buscarModelo } from "@/services/adminService"
import {
  buscarContextualizacao,
  salvarContextualizacao,
  sugerirComIa,
} from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import { fonteModelos } from "@/services/opcoes"
import type { AtivoDetalhe, ModeloFundacional } from "@/types"

type Respostas = Record<string, unknown>
/** Valor de cada pergunta ("Sim", "Nao" ou vazio) e o modelo escolhido. */
type Valores = Record<Chave, string> & { modelo_id: string }
/** Respostas preenchidas por sugestão de IA: valor sugerido e justificativa. */
type Sugeridas = Partial<Record<Chave, { valor: string; justificativa: string }>>

// Após poucos segundos de espera, oferece seguir sem a sugestão (entrega parcial, 1.5).
const ESPERA_ATE_PULAR_MS = 3000

const paraCampo = (v: unknown) => (v === true ? "Sim" : v === false ? "Nao" : "")

const idDoModelo = (m: unknown) =>
  m && typeof m === "object" && "id" in m ? String((m as { id: unknown }).id) : ""

const paraValores = (respostas: Respostas) =>
  ({
    ...Object.fromEntries(PERGUNTAS.map((p) => [p.chave, paraCampo(respostas[p.chave])])),
    modelo_id: idDoModelo(respostas.modelo_fundacional),
  }) as Valores

interface Props {
  ativo: AtivoDetalhe
  podeEditar: boolean
  onChange: () => void
  /** Avisa a página que há respostas não salvas. */
  onAlterado: (alterado: boolean) => void
  /** Informa quantas perguntas têm resposta salva. */
  onRespondidas: (total: number) => void
}

export function QuestionarioCard({
  ativo,
  podeEditar,
  onChange,
  onAlterado,
  onRespondidas,
}: Props) {
  const { usuario } = useAuth()
  const form = useFormulario<Valores>(paraValores({}))
  const { valores, set, alterado, reiniciar } = form
  const [original, setOriginal] = useState<Respostas>({})
  const [data, setData] = useState<string | null>(null)
  const [modelo, setModelo] = useState<ModeloFundacional | null>(null)
  const [carga, setCarga] = useState<"carregando" | "pronto" | { erro: string }>("carregando")
  const [sugeridas, setSugeridas] = useState<Sugeridas>({})
  const [sugerindo, setSugerindo] = useState(false)
  const [demorando, setDemorando] = useState(false)
  const [avisoIa, setAvisoIa] = useState<string | null>(null)
  const sugestaoRef = useRef<AbortController | null>(null)

  const receber = useCallback(
    (respostas: Respostas, atualizadoEm: string | null) => {
      const novos = paraValores(respostas)
      setOriginal(respostas)
      setData(atualizadoEm)
      reiniciar(novos)
      onRespondidas(PERGUNTAS.filter((p) => novos[p.chave]).length)
      // Respostas já gravadas com origem "ia" continuam marcadas enquanto não forem corrigidas.
      const origens = (respostas.origens ?? {}) as Record<string, string>
      setSugeridas((atuais) =>
        Object.fromEntries(
          PERGUNTAS.filter((p) => origens[p.chave] === "ia" && novos[p.chave]).map((p) => [
            p.chave,
            atuais[p.chave] ?? { valor: novos[p.chave], justificativa: "" },
          ]),
        ),
      )
    },
    // As duas funções só repassam valores ao estado: não precisam refazer a carga.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const carregar = useCallback(() => {
    let naTela = true
    setCarga("carregando")
    buscarContextualizacao(ativo.id)
      .then((c) => {
        if (!naTela) return
        receber(c?.respostas ?? {}, c?.data ?? null)
        setCarga("pronto")
      })
      .catch((e) => {
        if (naTela) setCarga({ erro: mensagemDeErroApi(e, "carregar o questionário") })
      })
    return () => {
      naTela = false
    }
  }, [ativo.id, receber])

  useEffect(() => carregar(), [carregar])
  useEffect(() => () => sugestaoRef.current?.abort(), [])
  useEffect(() => onAlterado(alterado), [alterado, onAlterado])

  // Situação e restrições atuais do modelo, que podem ter mudado desde a resposta.
  const modeloId = valores.modelo_id
  useEffect(() => {
    if (!modeloId || modelo?.id === modeloId) return
    let atual = true
    // Sem resposta (ex.: modelo removido), vale o que já está gravado.
    buscarModelo(modeloId)
      .then((m) => atual && setModelo(m))
      .catch(() => atual && setModelo(null))
    return () => {
      atual = false
    }
  }, [modeloId, modelo?.id])

  const usaModelo = valores.usa_modelo_fundacional === "Sim"
  // Resposta antiga em texto livre (ex.: dados de exemplo) conta como preenchida.
  const modeloLegado =
    typeof original.modelo_fundacional === "string" ? original.modelo_fundacional : null
  const faltaModelo = usaModelo && !modeloId && !modeloLegado
  const respondidas = PERGUNTAS.filter((p) => valores[p.chave]).length

  // Corrigir uma sugestão (valor diferente do sugerido) passa a contar como resposta do usuário.
  const alterarCampo = (chave: Chave, valor: string) => {
    set(chave)(valor)
    setSugeridas((s) => (s[chave]?.valor === valor ? s : { ...s, [chave]: undefined }))
  }

  const pularSugestao = () => {
    sugestaoRef.current?.abort()
    setAvisoIa("Sugestão ignorada. Preencha o questionário manualmente.")
  }

  const sugerir = async () => {
    const controller = new AbortController()
    sugestaoRef.current = controller
    setAvisoIa(null)
    form.setErro(null)
    setSugerindo(true)
    setDemorando(false)
    const timer = setTimeout(() => setDemorando(true), ESPERA_ATE_PULAR_MS)
    try {
      const r = await sugerirComIa(ativo.id, controller.signal)
      // Só preenche o que ainda não foi respondido: nunca sobrescreve o usuário.
      const novas: Sugeridas = {}
      const preenchidos: Partial<Valores> = {}
      for (const { chave } of PERGUNTAS) {
        const sugestao = r.sugestoes[chave]
        if (!sugestao || valores[chave]) continue
        const valor = sugestao.valor ? "Sim" : "Nao"
        preenchidos[chave] = valor
        novas[chave] = { valor, justificativa: sugestao.justificativa }
      }
      form.setValores((v) => ({ ...v, ...preenchidos }))
      setSugeridas((s) => ({ ...s, ...novas }))
      setAvisoIa(
        Object.keys(novas).length
          ? "Sugestões da IA aplicadas. Revise, confirme ou corrija cada resposta antes de salvar."
          : "A IA não trouxe sugestões para as perguntas ainda em branco.",
      )
    } catch (e) {
      if (isCancel(e)) return
      // 422: descrição curta (a mensagem vem da API). Demais falhas: IA fora do ar ou lenta.
      const insuficiente = isAxiosError(e) && e.response?.status === 422
      setAvisoIa(
        insuficiente
          ? mensagemDeErroApi(e)
          : "Sugestão automática indisponível no momento. Preencha o questionário manualmente.",
      )
    } finally {
      clearTimeout(timer)
      setSugerindo(false)
      setDemorando(false)
    }
  }

  const salvar = () => {
    // Preserva chaves desconhecidas já gravadas e registra a origem das respostas.
    const respostas: Respostas = { ...original }
    const origens: Record<string, string> = {
      ...((original.origens as Record<string, string> | undefined) ?? {}),
    }
    for (const { chave } of PERGUNTAS) {
      const v = valores[chave]
      if (v) {
        respostas[chave] = v === "Sim"
        origens[chave] = sugeridas[chave]?.valor === v ? "ia" : "usuario"
      } else {
        delete respostas[chave]
        delete origens[chave]
      }
    }
    if (!usaModelo || faltaModelo) {
      delete respostas.modelo_fundacional
    } else if (modelo && modelo.id === modeloId) {
      respostas.modelo_fundacional = {
        id: modelo.id,
        fornecedor: modelo.fornecedor,
        modelo: modelo.modelo,
        versao_variante: modelo.versao_variante,
        situacao: modelo.situacao,
      }
    }
    respostas.origens = origens

    void form.enviar(async () => {
      const c = await salvarContextualizacao(ativo.id, respostas)
      receber(c.respostas, c.data)
      setAvisoIa(null)
      avisar("Questionário salvo.")
      onChange()
    }, "salvar o questionário")
  }

  const admin = usuario?.papel_sistema === "Admin"
  const total = PERGUNTAS.length

  return (
    <Secao
      titulo="Questionário de avaliação"
      descricao={
        carga === "pronto" && (
          <>
            {respondidas} de {total} respondidas
            {faltaModelo && ", falta informar o modelo"}.{" "}
            {data ? `Última atualização em ${formatarData(data)}.` : "Ainda não foi salvo."}
          </>
        )
      }
      acoes={
        podeEditar &&
        carga === "pronto" && (
          <Button
            variant="outline"
            onClick={() => void sugerir()}
            disabled={sugerindo || form.enviando || respondidas === total}
          >
            <Sparkles /> Sugerir com IA
          </Button>
        )
      }
    >
      {carga === "carregando" ? (
        <div role="status" className="grid gap-6 pt-2">
          <span className="sr-only">Carregando...</span>
          {PERGUNTAS.map((p) => (
            <div key={p.chave} className="flex items-center justify-between gap-8">
              <Skeleton className="h-5 w-64 max-w-full" />
              <Skeleton className="h-10 w-36 shrink-0" />
            </div>
          ))}
        </div>
      ) : carga !== "pronto" ? (
        <ErroBanner mensagem={carga.erro} onRetry={carregar} />
      ) : (
        <>
          {(sugerindo || avisoIa) && (
            <div
              role="status"
              className="surgir flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-accent px-4 py-3"
            >
              {sugerindo ? (
                <>
                  <Carregando className="text-primary" />
                  Analisando a descrição...
                  {demorando && (
                    <Button variant="link" className="surgir" onClick={pularSugestao}>
                      Pular sugestão e preencher manualmente
                    </Button>
                  )}
                </>
              ) : (
                avisoIa
              )}
            </div>
          )}

          <ul className="divide-y">
            {PERGUNTAS.map((p) => (
              <Pergunta
                key={p.chave}
                chave={p.chave}
                texto={p.texto}
                valor={valores[p.chave]}
                sugestao={valores[p.chave] ? sugeridas[p.chave] : undefined}
                desabilitada={!podeEditar}
                onChange={(v) => alterarCampo(p.chave, v)}
              >
                {p.chave === "usa_modelo_fundacional" && usaModelo && (
                  <div className="surgir mt-4 grid gap-3 sm:max-w-md">
                    <BuscaField
                      id="modelo_fundacional"
                      label="Modelo fundacional"
                      required
                      fonte={fonteModelos}
                      value={modeloId}
                      onChange={(id, opcao) => {
                        set("modelo_id")(id)
                        setModelo(opcao?.dados ?? null)
                      }}
                      disabled={!podeEditar}
                      placeholder={
                        modeloLegado
                          ? `Registrado: ${modeloLegado}`
                          : "Digite o fornecedor ou o modelo"
                      }
                      mensagemVazia={
                        admin
                          ? "Nenhum modelo encontrado. Cadastre em Modelos e tecnologias."
                          : "Nenhum modelo encontrado. Peça a um Admin para cadastrá-lo."
                      }
                    />
                    {modelo && <SituacaoDoModelo modelo={modelo} />}
                    {faltaModelo && podeEditar && admin && (
                      <p className="text-xs text-muted-foreground">
                        O modelo não está na lista?{" "}
                        <Link to="/modelos-tecnologias" className="text-primary underline">
                          Cadastrar modelo
                        </Link>
                      </p>
                    )}
                  </div>
                )}
              </Pergunta>
            ))}
          </ul>

          {podeEditar ? (
            // Com algo a salvar, a barra acompanha a rolagem.
            <div
              className={cn(
                "grid gap-3 border-t bg-background pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
                alterado && "sticky bottom-0 z-10",
              )}
            >
              {form.erro && <ErroBanner mensagem={form.erro} />}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button onClick={salvar} disabled={!alterado || form.enviando || sugerindo}>
                  {form.enviando && <Carregando />} Salvar respostas
                </Button>
                {alterado && !form.enviando && (
                  <span role="status" className="surgir text-tone-atencao">
                    Alterações não salvas
                  </span>
                )}
              </div>
            </div>
          ) : (
            <p className="border-t pt-4 text-xs text-muted-foreground">
              {ativo.situacao === "Descontinuado"
                ? "Ativo descontinuado: o questionário não pode mais ser alterado."
                : "Apenas o Owner, o Responsável Técnico do ativo ou um Admin editam o questionário."}
            </p>
          )}
        </>
      )}
    </Secao>
  )
}

interface PerguntaProps {
  chave: Chave
  texto: string
  /** "Sim", "Nao" ou vazio: rascunho parcial é aceito. */
  valor: string
  sugestao?: { justificativa: string }
  desabilitada: boolean
  onChange: (valor: string) => void
  children?: ReactNode
}

/** Pergunta de sim ou não, com as duas respostas à vista. */
function Pergunta({
  chave,
  texto,
  valor,
  sugestao,
  desabilitada,
  onChange,
  children,
}: PerguntaProps) {
  const idDoTexto = `${chave}-pergunta`
  return (
    <li className="py-5">
      <div className="grid items-center gap-x-8 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid gap-1">
          <p id={idDoTexto} className="text-base font-medium">
            {texto}
          </p>
          {sugestao && (
            <p className="surgir grid gap-1 text-xs text-pretty text-muted-foreground">
              <Badge variant="info" className="text-xs text-foreground">
                Sugerido pela IA
              </Badge>
              {sugestao.justificativa}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <RadioGroup
            id={chave}
            aria-labelledby={idDoTexto}
            value={valor}
            onValueChange={(v) => onChange(v as string)}
            disabled={desabilitada}
            className="flex-nowrap max-sm:flex-1"
          >
            <RadioItem value="Sim" className="min-w-18 justify-center max-sm:flex-1">
              Sim
            </RadioItem>
            <RadioItem value="Nao" className="min-w-18 justify-center max-sm:flex-1">
              Não
            </RadioItem>
          </RadioGroup>
          {!desabilitada && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Limpar resposta: ${texto}`}
              // Invisível em vez de ausente: as respostas não saem do lugar.
              className={cn("sm:order-first", !valor && "invisible")}
              onClick={() => onChange("")}
            >
              <X />
            </Button>
          )}
        </div>
      </div>
      {children}
    </li>
  )
}

/** O que o catálogo diz hoje sobre o modelo escolhido. */
function SituacaoDoModelo({ modelo }: { modelo: ModeloFundacional }) {
  return (
    <div className="grid gap-1 text-xs text-muted-foreground">
      <p className="flex flex-wrap items-center gap-2">
        Situação no catálogo:
        <Badge variant={situacaoModeloVariant[modelo.situacao]} className="text-xs text-foreground">
          {situacaoModeloLabel[modelo.situacao]}
        </Badge>
      </p>
      {modelo.restricoes_uso && <p>Restrições: {modelo.restricoes_uso}</p>}
      {modelo.proxima_revisao && <p>Próxima revisão: {formatarDia(modelo.proxima_revisao)}</p>}
    </div>
  )
}
