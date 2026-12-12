import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { useFormulario } from "@/hooks/use-formulario"
import { avisar } from "@/lib/avisos"
import { editarAtivo } from "@/services/ativosService"
import type { AtivoDetalhe } from "@/types"
import { faltaNoCadastro, paraApi, type ValoresAtivo } from "./cadastro"
import { CamposClassificacao, CamposIdentificacao } from "./CamposDoAtivo"

function EditarAtivoForm({ ativo, onSalvo }: { ativo: AtivoDetalhe; onSalvo: () => void }) {
  const form = useFormulario<ValoresAtivo>({
    nome: ativo.nome,
    tipo_componente: ativo.tipo_componente,
    dominio_id: ativo.dominio_id,
    descricao: ativo.descricao ?? "",
    objetivo: ativo.objetivo ?? "",
    criticidade: ativo.criticidade ?? "",
    usa_cloud: ativo.usa_cloud ? "Sim" : "Nao",
  })

  const salvar = () => {
    const falta = faltaNoCadastro(form.valores)
    if (falta) return form.setErro(falta)
    void form.enviar(async () => {
      await editarAtivo(ativo.id, paraApi(form.valores))
      avisar("Alterações salvas.")
      onSalvo()
    }, "salvar o ativo")
  }

  return (
    <FormularioModal
      titulo="Editar ativo"
      descricao="Altere os dados do cadastro. As mudanças ficam registradas na auditoria."
      onEnviar={salvar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar="Salvar alterações"
      bloqueado={!form.alterado}
    >
      <CamposIdentificacao valores={form.valores} set={form.set} />
      <CamposClassificacao valores={form.valores} set={form.set} />
    </FormularioModal>
  )
}

interface Props {
  ativo: AtivoDetalhe
  aberto: boolean
  onAbertoChange: (aberto: boolean) => void
  onSalvo: () => void
}

export function EditarAtivoDialog({ ativo, aberto, onAbertoChange, onSalvo }: Props) {
  return (
    <FormDialog aberto={aberto} onAbertoChange={onAbertoChange} className="sm:max-w-2xl">
      <EditarAtivoForm
        ativo={ativo}
        onSalvo={() => {
          onAbertoChange(false)
          onSalvo()
        }}
      />
    </FormDialog>
  )
}
