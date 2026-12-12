import { EscolhaField } from "@/components/common/EscolhaField"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { AreaTextoField } from "@/components/common/TextoField"
import { useFormulario } from "@/hooks/use-formulario"
import { trilhas } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { salvarEnquadramento } from "@/services/ativosService"
import type { AtivoDetalhe } from "@/types"

function TrilhaForm({ ativo, onSalvo }: { ativo: AtivoDetalhe; onSalvo: () => void }) {
  const atual = ativo.motor_enquadramento
  const form = useFormulario({
    trilha_governanca: atual?.trilha_governanca ?? "",
    explicacao_enquadramento: atual?.explicacao_enquadramento ?? "",
  })
  const { valores, set } = form
  const explicacao = valores.explicacao_enquadramento.trim()

  // A API aceita outros nomes: a trilha já gravada não pode sumir da lista.
  const opcoes =
    atual && !trilhas.includes(atual.trilha_governanca)
      ? [...trilhas, atual.trilha_governanca]
      : trilhas

  const salvar = () =>
    void form.enviar(async () => {
      await salvarEnquadramento(ativo.id, {
        trilha_governanca: valores.trilha_governanca,
        explicacao_enquadramento: explicacao,
      })
      avisar("Trilha de governança salva.")
      onSalvo()
    }, "salvar a trilha")

  return (
    <FormularioModal
      titulo="Trilha de governança"
      descricao="Definição manual, feita por um Admin. A explicação fica visível para todos."
      onEnviar={salvar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar="Salvar trilha"
      bloqueado={!form.alterado || !valores.trilha_governanca || !explicacao}
    >
      <EscolhaField
        id="trilha_governanca"
        label="Trilha"
        required
        options={opcoes.map((t) => ({ value: t, label: t }))}
        value={valores.trilha_governanca}
        onChange={set("trilha_governanca")}
      />
      <AreaTextoField
        id="explicacao_enquadramento"
        label="Explicação"
        required
        rows={3}
        placeholder="Por que o ativo segue esta trilha?"
        value={valores.explicacao_enquadramento}
        onChange={set("explicacao_enquadramento")}
      />
    </FormularioModal>
  )
}

interface Props {
  ativo: AtivoDetalhe
  aberto: boolean
  onAbertoChange: (aberto: boolean) => void
  onSalvo: () => void
}

export function TrilhaDialog({ ativo, aberto, onAbertoChange, onSalvo }: Props) {
  return (
    <FormDialog aberto={aberto} onAbertoChange={onAbertoChange}>
      <TrilhaForm
        ativo={ativo}
        onSalvo={() => {
          onAbertoChange(false)
          onSalvo()
        }}
      />
    </FormDialog>
  )
}
