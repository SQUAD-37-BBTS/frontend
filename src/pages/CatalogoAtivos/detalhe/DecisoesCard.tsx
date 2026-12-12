import { useState } from "react"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { ErroBanner } from "@/components/common/ErroBanner"
import { EscolhaField } from "@/components/common/EscolhaField"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { Mensagem } from "@/components/common/Mensagem"
import { Secao } from "@/components/common/Secao"
import { AreaTextoField } from "@/components/common/TextoField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useFormulario } from "@/hooks/use-formulario"
import {
  formatarData,
  resultadoLabel,
  resultadoVariant,
  rotuloTipoDecisao,
  tiposDecisao,
} from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { registrarDecisao } from "@/services/ativosService"
import type { AtivoDetalhe, Decisao, ResultadoDecisao } from "@/types"

/** O que cada resultado faz com um ativo em Rascunho. Nos demais, a situação não muda. */
const efeitoNoRascunho: Record<ResultadoDecisao, string> = {
  Aprovado: "O ativo passa a Inventariado.",
  Rejeitado: "O ativo continua em Rascunho.",
  Risco_Aceito: "O ativo passa a Inventariado, com o risco registrado.",
  Adequacao_Solicitada: "O ativo continua em Rascunho até ser ajustado.",
}

interface Props {
  ativo: AtivoDetalhe
  /** null enquanto carrega. */
  decisoes: Decisao[] | null
  erro: string | null
  podeDecidir: boolean
  onChange: () => void
  /** A página também abre este diálogo, pelo próximo passo do ativo. */
  registrando: boolean
  onRegistrandoChange: (aberto: boolean) => void
}

export function DecisoesCard({
  ativo,
  decisoes,
  erro,
  podeDecidir,
  onChange,
  registrando,
  onRegistrandoChange,
}: Props) {
  return (
    <Secao
      titulo="Decisões de governança"
      descricao="Histórico imutável: decisões não podem ser editadas nem removidas."
      acoes={
        podeDecidir && (
          <Button variant="outline" onClick={() => onRegistrandoChange(true)}>
            Registrar decisão
          </Button>
        )
      }
    >
      {erro ? (
        <ErroBanner mensagem={erro} onRetry={onChange} />
      ) : !decisoes ? (
        <Skeleton className="h-16 w-full" />
      ) : decisoes.length === 0 ? (
        <Mensagem titulo="Nenhuma decisão registrada" className="pt-2 pb-6">
          Aprovar o ativo ou aceitar o risco é o que conclui o inventário.
        </Mensagem>
      ) : (
        <ol className="-mt-4 divide-y">
          {decisoes.map((d) => (
            <li key={d.id} className="grid gap-x-8 gap-y-2 py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
              <time dateTime={d.data} className="text-muted-foreground tabular-nums">
                {formatarData(d.data)}
              </time>
              <div className="grid gap-1.5">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Badge variant={resultadoVariant[d.resultado_decisao]} className="font-medium">
                    {resultadoLabel[d.resultado_decisao]}
                  </Badge>
                  <span className="text-muted-foreground">{rotuloTipoDecisao(d.tipo_decisao)}</span>
                </p>
                <p className="max-w-2xl text-base break-words whitespace-pre-line">
                  {d.justificativa}
                </p>
                <p className="text-xs text-muted-foreground">Registrada por {d.pessoa.nome}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {!podeDecidir && (
        <p className="border-t pt-4 text-xs text-muted-foreground">
          {ativo.situacao === "Descontinuado"
            ? "Ativo descontinuado não recebe novas decisões."
            : "Apenas o Owner do ativo (ou um Admin) registra decisões."}
        </p>
      )}

      <FormDialog aberto={registrando} onAbertoChange={onRegistrandoChange}>
        <DecisaoForm
          ativo={ativo}
          onSalvo={() => {
            onRegistrandoChange(false)
            onChange() // a situação do ativo pode ter mudado
          }}
        />
      </FormDialog>
    </Secao>
  )
}

function DecisaoForm({ ativo, onSalvo }: { ativo: AtivoDetalhe; onSalvo: () => void }) {
  const form = useFormulario({ tipo_decisao: "", resultado_decisao: "", justificativa: "" })
  const { valores, set } = form
  const [confirmando, setConfirmando] = useState(false)

  const rascunho = ativo.situacao === "Rascunho"
  const resultado = valores.resultado_decisao as ResultadoDecisao | ""
  const inventaria = rascunho && (resultado === "Aprovado" || resultado === "Risco_Aceito")
  // A API recusa a aprovação (409) enquanto faltar resposta.
  const impedida = inventaria && ativo.pendencias.includes("sem_questionario")

  return (
    <FormularioModal
      titulo="Registrar decisão"
      descricao="A decisão entra no histórico do ativo com seu nome e a data."
      onEnviar={() => setConfirmando(true)}
      onCancelar={form.cancelar}
      enviando={false}
      erro={null}
      rotuloEnviar="Registrar"
      bloqueado={
        impedida || !valores.tipo_decisao || !resultado || !valores.justificativa.trim()
      }
    >
      <EscolhaField
        id="tipo_decisao"
        label="Tipo de decisão"
        required
        options={tiposDecisao}
        value={valores.tipo_decisao}
        onChange={set("tipo_decisao")}
      />
      <EscolhaField
        id="resultado_decisao"
        label="Resultado"
        required
        options={(Object.keys(resultadoLabel) as ResultadoDecisao[]).map((r) => ({
          value: r,
          label: resultadoLabel[r],
          descricao: rascunho ? efeitoNoRascunho[r] : undefined,
        }))}
        value={resultado}
        onChange={set("resultado_decisao")}
        descricao={rascunho ? undefined : "O ativo já está inventariado: a situação dele não muda."}
      />
      {impedida && (
        <p
          role="alert"
          className="surgir rounded-lg bg-tone-atencao-fundo px-4 py-3 text-tone-atencao"
        >
          Para {resultado === "Aprovado" ? "aprovar" : "aceitar o risco"}, complete antes o
          questionário de avaliação.
        </p>
      )}
      <AreaTextoField
        id="justificativa"
        label="Justificativa"
        required
        rows={3}
        placeholder="Explique o motivo da decisão..."
        value={valores.justificativa}
        onChange={set("justificativa")}
      />

      <ConfirmarDialog
        aberto={confirmando}
        onFechar={() => setConfirmando(false)}
        titulo="Registrar esta decisão?"
        descricao={`Resultado: ${resultado && resultadoLabel[resultado]}. ${inventaria ? "O ativo passará para Inventariado. " : ""}Depois de registrada, a decisão não poderá ser editada nem removida.`}
        rotuloConfirmar="Registrar decisão"
        rotuloCancelar="Revisar"
        onConfirmar={async () => {
          await registrarDecisao(ativo.id, {
            tipo_decisao: valores.tipo_decisao,
            resultado_decisao: resultado as ResultadoDecisao,
            justificativa: valores.justificativa.trim(),
          })
          avisar("Decisão registrada.")
          onSalvo()
        }}
      />
    </FormularioModal>
  )
}
