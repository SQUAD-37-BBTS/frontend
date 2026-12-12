import { useState } from "react"
import { Gavel } from "lucide-react"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { ErroBanner } from "@/components/common/ErroBanner"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { SelectField } from "@/components/common/SelectField"
import { AreaTextoField } from "@/components/common/TextoField"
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

const opcoesResultado = (Object.keys(resultadoLabel) as ResultadoDecisao[]).map((r) => ({
  value: r,
  label: resultadoLabel[r],
}))

interface Props {
  ativo: AtivoDetalhe
  /** null enquanto carrega. */
  decisoes: Decisao[] | null
  erro: string | null
  podeDecidir: boolean
  onChange: () => void
}

export function DecisoesCard({ ativo, decisoes, erro, podeDecidir, onChange }: Props) {
  const [registrando, setRegistrando] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Decisões de governança</CardTitle>
        <CardDescription>
          Histórico imutável: decisões não podem ser editadas nem removidas.
        </CardDescription>
        {podeDecidir && (
          <CardAction>
            <Button onClick={() => setRegistrando(true)}>
              <Gavel /> Registrar decisão
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-4">
        {erro ? (
          <ErroBanner mensagem={erro} onRetry={onChange} />
        ) : !decisoes ? (
          <Skeleton className="h-16 w-full" />
        ) : decisoes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma decisão registrada.</p>
        ) : (
          <ul className="divide-y">
            {decisoes.map((d) => (
              <li key={d.id} className="grid gap-1 py-3 text-sm first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={resultadoVariant[d.resultado_decisao]}>
                      {resultadoLabel[d.resultado_decisao]}
                    </Badge>
                    <span className="font-medium">{rotuloTipoDecisao(d.tipo_decisao)}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {d.pessoa.nome} · {formatarData(d.data)}
                  </span>
                </div>
                <p className="break-words whitespace-pre-line text-muted-foreground">
                  {d.justificativa}
                </p>
              </li>
            ))}
          </ul>
        )}

        {!podeDecidir && (
          <p className="text-xs text-muted-foreground">
            {ativo.situacao === "Descontinuado"
              ? "Ativo descontinuado não recebe novas decisões."
              : "Apenas o Owner do ativo (ou um Admin) registra decisões."}
          </p>
        )}
      </CardContent>

      <FormDialog aberto={registrando} onAbertoChange={setRegistrando}>
        <DecisaoForm
          ativo={ativo}
          onSalvo={() => {
            setRegistrando(false)
            onChange() // a situação do ativo pode ter mudado
          }}
        />
      </FormDialog>
    </Card>
  )
}

function DecisaoForm({ ativo, onSalvo }: { ativo: AtivoDetalhe; onSalvo: () => void }) {
  const form = useFormulario({ tipo_decisao: "", resultado_decisao: "", justificativa: "" })
  const { valores, set } = form
  const [confirmando, setConfirmando] = useState(false)

  const resultado = valores.resultado_decisao as ResultadoDecisao | ""
  const inventaria =
    ativo.situacao === "Rascunho" && (resultado === "Aprovado" || resultado === "Risco_Aceito")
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
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          id="tipo_decisao"
          label="Tipo de decisão"
          required
          options={tiposDecisao}
          value={valores.tipo_decisao}
          onChange={set("tipo_decisao")}
        />
        <SelectField
          id="resultado_decisao"
          label="Resultado"
          required
          options={opcoesResultado}
          value={resultado}
          onChange={set("resultado_decisao")}
        />
      </div>
      <AreaTextoField
        id="justificativa"
        label="Justificativa"
        required
        rows={4}
        placeholder="Explique o motivo da decisão..."
        value={valores.justificativa}
        onChange={set("justificativa")}
      />
      {impedida ? (
        <p role="alert" className="rounded-lg bg-tone-atencao-fundo p-3 text-sm text-tone-atencao">
          Para {resultado === "Aprovado" ? "aprovar" : "aceitar o risco"}, complete antes o
          questionário de avaliação.
        </p>
      ) : (
        inventaria && (
          <p className="text-sm text-muted-foreground">
            Com este resultado, o ativo passa de Rascunho para Inventariado.
          </p>
        )
      )}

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
