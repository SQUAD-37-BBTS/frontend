import { useCallback, useEffect, useState } from "react"
import { Check, Lightbulb, X } from "lucide-react"
import { ErroBanner } from "@/components/common/ErroBanner"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { AreaTextoField } from "@/components/common/TextoField"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormulario } from "@/hooks/use-formulario"
import { formatarData } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { buscarRecomendacao, responderRecomendacao } from "@/services/ativosService"
import { mensagemDeErroApi } from "@/services/erros"
import type { AtivoDetalhe, RecomendacaoGovernanca } from "@/types"

type Acao = "Aceitar" | "Rejeitar"

interface Props {
  ativo: AtivoDetalhe
  podeDecidir: boolean
  /** Atualiza o histórico de decisões e o ativo depois de uma resposta. */
  onResposta: () => void
  /** Muda quando papéis ou questionário mudam, para recalcular a recomendação. */
  versao: string
}

/**
 * Recomendação de governança (história 2). A IA só recomenda: aceitar ou
 * rejeitar é ato do Owner, com justificativa, e vira decisão imutável.
 * Depois de respondida fica recolhida, até que a recomendação mude.
 */
export function RecomendacaoCard({ ativo, podeDecidir, onResposta, versao }: Props) {
  const [dados, setDados] = useState<RecomendacaoGovernanca | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [acao, setAcao] = useState<Acao | null>(null)

  const carregar = useCallback(() => {
    let atual = true
    setErro(null)
    buscarRecomendacao(ativo.id)
      .then((r) => atual && setDados(r))
      .catch((e) => atual && setErro(mensagemDeErroApi(e, "carregar a recomendação")))
    return () => {
      atual = false
    }
  }, [ativo.id])

  useEffect(() => carregar(), [carregar, versao])

  if (erro) return <ErroBanner mensagem={erro} onRetry={carregar} />
  if (!dados?.recomendacoes.length) return null

  const ultima = dados.ultima_resposta
  if (dados.respondida && ultima) {
    return (
      <Card size="sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="size-4" /> Recomendação{" "}
            {ultima.tipo_decisao === "Recomendacao_Aceita" ? "aceita" : "rejeitada"}
          </CardTitle>
          <CardDescription>
            {dados.texto} Respondida por {ultima.pessoa.nome} em {formatarData(ultima.data)}.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="ring-primary/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="size-4 text-primary" /> Recomendação de governança
        </CardTitle>
        <CardDescription>
          Sugestão automática com base no cadastro. A decisão é sempre do Owner e fica registrada.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <p className="text-sm">{dados.texto}</p>
        {podeDecidir ? (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setAcao("Aceitar")}>
              <Check /> Aceitar
            </Button>
            <Button variant="outline" onClick={() => setAcao("Rejeitar")}>
              <X /> Rejeitar
            </Button>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Apenas o Owner do ativo (ou um Admin) aceita ou rejeita recomendações.
          </p>
        )}
      </CardContent>

      <FormDialog aberto={acao !== null} onAbertoChange={(aberto) => !aberto && setAcao(null)}>
        {acao && (
          <RespostaForm
            ativo={ativo}
            acao={acao}
            texto={dados.texto}
            onSalvo={() => {
              setAcao(null)
              carregar()
              onResposta()
            }}
          />
        )}
      </FormDialog>
    </Card>
  )
}

interface RespostaFormProps {
  ativo: AtivoDetalhe
  acao: Acao
  texto: string | null
  onSalvo: () => void
}

function RespostaForm({ ativo, acao, texto, onSalvo }: RespostaFormProps) {
  const form = useFormulario({ justificativa: "" })
  const justificativa = form.valores.justificativa.trim()

  const responder = () =>
    void form.enviar(async () => {
      await responderRecomendacao(ativo.id, acao, justificativa)
      avisar(acao === "Aceitar" ? "Recomendação aceita." : "Recomendação rejeitada.")
      onSalvo()
    }, "registrar a resposta")

  return (
    <FormularioModal
      titulo={`${acao} recomendação`}
      descricao={texto}
      onEnviar={responder}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar={acao}
      bloqueado={!justificativa}
    >
      <AreaTextoField
        id="justificativa_recomendacao"
        label="Justificativa"
        required
        rows={3}
        placeholder="Por que está aceitando ou rejeitando a recomendação?"
        value={form.valores.justificativa}
        onChange={form.set("justificativa")}
      />
      <p className="text-sm text-muted-foreground">
        {acao === "Aceitar"
          ? "O histórico registrará uma adequação solicitada."
          : "O histórico registrará que o risco foi aceito."}{" "}
        A resposta não poderá ser editada nem removida.
      </p>
    </FormularioModal>
  )
}
