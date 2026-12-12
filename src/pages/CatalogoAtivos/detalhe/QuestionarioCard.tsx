import { useCallback, useEffect, useRef, useState } from "react"
import { isAxiosError, isCancel } from "axios"
import { Loader2, Save, Sparkles } from "lucide-react"
import { Link } from "react-router"
import { BuscaField } from "@/components/common/BuscaField"
import { ErroBanner } from "@/components/common/ErroBanner"
import { SelectField } from "@/components/common/SelectField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/contexts/AuthContext"
import { useFormulario } from "@/hooks/use-formulario"
import { formatarData, formatarDia, situacaoModeloLabel, situacaoModeloVariant } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { PERGUNTAS, type Chave } from "@/lib/questionario"
import { buscarModelo } from "@/services/adminService"
import {
  buscarContextualizacao,
  salvarContextualizacao,
  sugerirComIa,
} from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import { fonteModelos } from "@/services/opcoes"
import type { AtivoDetalhe, ModeloFundacional } from "@/types"

const simNao = [
  { value: "Sim", label: "Sim" },
  { value: "Nao", label: "Não" },
]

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
}

export function QuestionarioCard({ ativo, podeEditar, onChange, onAlterado }: Props) {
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
    // `reiniciar` só repassa valores ao estado: não precisa refazer a carga.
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

  const daIa = PERGUNTAS.filter((p) => valores[p.chave] && sugeridas[p.chave])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Questionário de avaliação</CardTitle>
        <CardDescription>
          {carga === "pronto" && (
            <>
              {respondidas} de {PERGUNTAS.length} respondidas
              {faltaModelo && ", falta informar o modelo"}.{" "}
              {data ? `Última atualização em ${formatarData(data)}.` : "Ainda não foi salvo."}
            </>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {carga === "carregando" ? (
          <div role="status" className="grid gap-4 sm:grid-cols-2">
            <span className="sr-only">Carregando...</span>
            {PERGUNTAS.map((p) => (
              <Skeleton key={p.chave} className="h-16 w-full" />
            ))}
          </div>
        ) : carga !== "pronto" ? (
          <ErroBanner mensagem={carga.erro} onRetry={carregar} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {PERGUNTAS.map((p) => (
                <SelectField
                  key={p.chave}
                  id={p.chave}
                  label={p.texto}
                  options={simNao}
                  value={valores[p.chave]}
                  onChange={(v) => alterarCampo(p.chave, v)}
                  disabled={!podeEditar}
                  opcaoVazia="Não respondido"
                />
              ))}
            </div>

            {daIa.length > 0 && (
              <ul className="grid gap-1 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
                {daIa.map((p) => (
                  <li key={p.chave}>
                    <Badge variant="outline">Sugerido pela IA</Badge> <strong>{p.texto}</strong>{" "}
                    {sugeridas[p.chave]?.justificativa}
                  </li>
                ))}
              </ul>
            )}

            {usaModelo && (
              <div className="grid gap-2 sm:max-w-md">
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
                    modeloLegado ? `Registrado: ${modeloLegado}` : "Digite o fornecedor ou o modelo"
                  }
                  mensagemVazia={
                    usuario?.papel_sistema === "Admin"
                      ? "Nenhum modelo encontrado. Cadastre em Modelos e tecnologias."
                      : "Nenhum modelo encontrado. Peça a um Admin para cadastrá-lo."
                  }
                />
                {modelo && (
                  <div className="grid gap-1 text-xs text-muted-foreground">
                    <p className="flex flex-wrap items-center gap-2">
                      Situação no catálogo:
                      <Badge variant={situacaoModeloVariant[modelo.situacao]}>
                        {situacaoModeloLabel[modelo.situacao]}
                      </Badge>
                    </p>
                    {modelo.restricoes_uso && <p>Restrições: {modelo.restricoes_uso}</p>}
                    {modelo.proxima_revisao && (
                      <p>Próxima revisão: {formatarDia(modelo.proxima_revisao)}</p>
                    )}
                  </div>
                )}
                {faltaModelo && podeEditar && usuario?.papel_sistema === "Admin" && (
                  <p className="text-xs text-muted-foreground">
                    O modelo não está na lista?{" "}
                    <Link to="/modelos-tecnologias" className="text-primary underline">
                      Cadastrar modelo
                    </Link>
                  </p>
                )}
              </div>
            )}

            {avisoIa && (
              <p role="status" className="text-sm text-muted-foreground">
                {avisoIa}
              </p>
            )}
            {form.erro && <ErroBanner mensagem={form.erro} />}

            {podeEditar ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={salvar} disabled={!alterado || form.enviando || sugerindo}>
                  {form.enviando ? <Loader2 className="animate-spin" /> : <Save />} Salvar respostas
                </Button>
                <Button
                  variant="outline"
                  onClick={() => void sugerir()}
                  disabled={sugerindo || form.enviando || respondidas === PERGUNTAS.length}
                >
                  {sugerindo ? <Loader2 className="animate-spin" /> : <Sparkles />}
                  {sugerindo ? "Analisando a descrição..." : "Sugerir com IA"}
                </Button>
                {sugerindo && demorando && (
                  <Button variant="ghost" onClick={pularSugestao}>
                    Pular sugestão e preencher manualmente
                  </Button>
                )}
                {alterado && !form.enviando && (
                  <span role="status" className="text-sm text-tone-atencao">
                    Alterações não salvas
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                {ativo.situacao === "Descontinuado"
                  ? "Ativo descontinuado: o questionário não pode mais ser alterado."
                  : "Apenas o Owner, o Responsável Técnico do ativo ou um Admin editam o questionário."}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
