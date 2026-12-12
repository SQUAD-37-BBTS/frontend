import { useState } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { DataTable, type Column } from "@/components/common/DataTable"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { MenuDeAcoes } from "@/components/common/MenuDeAcoes"
import { TextoField } from "@/components/common/TextoField"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useFormulario } from "@/hooks/use-formulario"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import { avisar } from "@/lib/avisos"
import {
  criarTecnologia,
  editarTecnologia,
  listarTecnologias,
  removerTecnologia,
} from "@/services/adminService"
import type { Tecnologia } from "@/types"

const columns: Column<Tecnologia>[] = [
  {
    id: "nome",
    header: "Tecnologia",
    cell: (t) => <span className="font-medium">{t.nome_tec}</span>,
  },
  { id: "fornecedor", header: "Fornecedor", cell: (t) => t.fornecedor ?? "—" },
]

interface FormProps {
  tecnologia: Tecnologia | null
  onSalvo: () => void
}

function TecnologiaForm({ tecnologia, onSalvo }: FormProps) {
  const form = useFormulario({
    nome_tec: tecnologia?.nome_tec ?? "",
    fornecedor: tecnologia?.fornecedor ?? "",
  })
  const { valores, set } = form
  const nome_tec = valores.nome_tec.trim()

  const salvar = () =>
    void form.enviar(
      async () => {
        const dados = { nome_tec, fornecedor: valores.fornecedor.trim() || null }
        if (tecnologia) await editarTecnologia(tecnologia.id, dados)
        else await criarTecnologia(dados)
        avisar(tecnologia ? "Alterações salvas." : "Tecnologia cadastrada.")
        onSalvo()
      },
      "salvar a tecnologia",
      { 409: "Esta tecnologia já está cadastrada para o mesmo fornecedor." },
    )

  return (
    <FormularioModal
      titulo={tecnologia ? "Editar tecnologia" : "Nova tecnologia"}
      descricao="Ferramenta ou plataforma usada nos ativos."
      onEnviar={salvar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar={tecnologia ? "Salvar alterações" : "Cadastrar tecnologia"}
      bloqueado={!nome_tec || !form.alterado}
    >
      <TextoField
        id="nome_tec"
        label="Nome"
        required
        maxLength={150}
        placeholder="Ex.: Power BI"
        value={valores.nome_tec}
        onChange={set("nome_tec")}
      />
      <TextoField
        id="fornecedor"
        label="Fornecedor"
        maxLength={150}
        placeholder="Ex.: Microsoft"
        value={valores.fornecedor}
        onChange={set("fornecedor")}
      />
    </FormularioModal>
  )
}

export function TecnologiasPainel() {
  const lista = useListaPaginada(listarTecnologias, "carregar as tecnologias")
  // "nova" abre o cadastro; uma tecnologia abre a edição.
  const [formulario, setFormulario] = useState<Tecnologia | "nova" | null>(null)
  const [removendo, setRemovendo] = useState<Tecnologia | null>(null)

  return (
    <>
      <div className="flex sm:justify-end">
        <Button onClick={() => setFormulario("nova")}>
          <Plus /> Nova tecnologia
        </Button>
      </div>

      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(t) => t.id}
        searchPlaceholder="Pesquisar por nome ou fornecedor"
        acoes={(t) => (
          <MenuDeAcoes rotulo={`Ações de ${t.nome_tec}`}>
            <DropdownMenuItem onClick={() => setFormulario(t)}>
              <Pencil /> Editar
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => setRemovendo(t)}>
              <Trash2 /> Remover
            </DropdownMenuItem>
          </MenuDeAcoes>
        )}
        emptyTitle={
          lista.filtrando ? "Nenhuma tecnologia encontrada" : "Nenhuma tecnologia cadastrada"
        }
        emptyDescription={lista.filtrando ? "Ajuste a busca." : undefined}
      />

      <FormDialog
        aberto={formulario !== null}
        onAbertoChange={(aberto) => !aberto && setFormulario(null)}
        className="sm:max-w-md"
      >
        <TecnologiaForm
          tecnologia={formulario === "nova" ? null : formulario}
          onSalvo={() => {
            setFormulario(null)
            lista.recarregar()
          }}
        />
      </FormDialog>
      <ConfirmarDialog
        aberto={removendo !== null}
        onFechar={() => setRemovendo(null)}
        titulo="Remover esta tecnologia?"
        descricao={removendo && `"${removendo.nome_tec}" sairá do catálogo. Não é possível desfazer.`}
        rotuloConfirmar="Remover"
        destrutivo
        onConfirmar={async () => {
          if (!removendo) return
          await removerTecnologia(removendo.id)
          avisar("Tecnologia removida.")
          lista.recarregar()
        }}
      />
    </>
  )
}
