import { useState } from "react"
import { Library, Pencil, Plus, Trash2 } from "lucide-react"
import { Link } from "react-router"
import { BuscaField } from "@/components/common/BuscaField"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { DataTable, type Column } from "@/components/common/DataTable"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { MenuDeAcoes } from "@/components/common/MenuDeAcoes"
import { Conteudo, PageHeader } from "@/components/common/PageHeader"
import { Pessoa } from "@/components/common/Pessoa"
import { TextoField } from "@/components/common/TextoField"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useFormulario } from "@/hooks/use-formulario"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import { useUltimo } from "@/hooks/use-ultimo"
import { avisar } from "@/lib/avisos"
import { linkCatalogo } from "@/lib/catalogo"
import {
  criarDominio,
  editarDominio,
  listarDominios,
  removerDominio,
} from "@/services/adminService"
import { fontePessoasAtivas } from "@/services/opcoes"
import type { DominioCompleto } from "@/types"

const columns: Column<DominioCompleto>[] = [
  { id: "nome", header: "Domínio", cell: (d) => <span className="font-medium">{d.nome}</span> },
  { id: "owner", header: "Owner do domínio", cell: (d) => <Pessoa nome={d.pessoa.nome} /> },
  {
    id: "ativos",
    header: "Ativos",
    cell: (d) =>
      d._count.ativo ? (
        <Link
          to={linkCatalogo({ dominio_id: d.id })}
          viewTransition
          className="rounded-sm text-primary tabular-nums underline decoration-current/35 underline-offset-4 hover:decoration-current"
        >
          {d._count.ativo} ativo{d._count.ativo > 1 && "s"}
        </Link>
      ) : (
        <span className="text-muted-foreground">Nenhum</span>
      ),
  },
]

function DominioForm({ dominio, onSalvo }: { dominio: DominioCompleto | null; onSalvo: () => void }) {
  const form = useFormulario({ nome: dominio?.nome ?? "", owner_id: dominio?.owner_id ?? "" })
  const { valores, set } = form
  const nome = valores.nome.trim()

  const salvar = () =>
    void form.enviar(
      async () => {
        const dados = { nome, owner_id: valores.owner_id }
        if (dominio) await editarDominio(dominio.id, dados)
        else await criarDominio(dados)
        avisar(dominio ? "Alterações salvas." : "Domínio criado.")
        onSalvo()
      },
      "salvar o domínio",
      { 409: "Já existe um domínio com este nome." },
    )

  return (
    <FormularioModal
      titulo={dominio ? "Editar domínio" : "Novo domínio"}
      descricao="Área de negócio que agrupa ativos."
      onEnviar={salvar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar={dominio ? "Salvar alterações" : "Criar domínio"}
      bloqueado={!nome || !valores.owner_id || !form.alterado}
    >
      <TextoField
        id="dominio-nome"
        label="Nome"
        required
        maxLength={150}
        placeholder="Ex.: Financeiro"
        value={valores.nome}
        onChange={set("nome")}
      />
      <BuscaField
        id="dominio-owner"
        label="Owner do domínio"
        required
        fonte={fontePessoasAtivas}
        value={valores.owner_id}
        onChange={set("owner_id")}
        placeholder="Digite o nome ou o e-mail"
        descricao="Responde pela área. Não é o mesmo que o Owner de cada ativo."
      />
    </FormularioModal>
  )
}

export default function DominiosPage() {
  const lista = useListaPaginada(listarDominios, "carregar os domínios")
  // "novo" abre o cadastro; um domínio abre a edição.
  const [formulario, setFormulario] = useState<DominioCompleto | "novo" | null>(null)
  const [removendo, setRemovendo] = useState<DominioCompleto | null>(null)
  const noFormulario = useUltimo(formulario)
  const aRemover = useUltimo(removendo)

  return (
    <Conteudo>
      <PageHeader
        title="Domínios"
        description="Áreas de negócio que organizam os ativos e os indicadores do Dashboard."
        actions={
          <Button onClick={() => setFormulario("novo")}>
            <Plus /> Novo domínio
          </Button>
        }
      />

      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(d) => d.id}
        searchPlaceholder="Pesquisar por nome"
        acoes={(d) => (
          <MenuDeAcoes rotulo={`Ações de ${d.nome}`}>
            <DropdownMenuItem
              render={<Link to={linkCatalogo({ dominio_id: d.id })} viewTransition />}
            >
              <Library /> Ver ativos
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFormulario(d)}>
              <Pencil /> Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={d._count.ativo > 0}
              onClick={() => setRemovendo(d)}
            >
              <Trash2 /> {d._count.ativo > 0 ? "Remover (há ativos vinculados)" : "Remover"}
            </DropdownMenuItem>
          </MenuDeAcoes>
        )}
        emptyTitle="Nenhum domínio encontrado"
        emptyDescription={
          lista.filtrando ? "Ajuste a busca." : "Crie o primeiro domínio para cadastrar ativos."
        }
      />

      <FormDialog
        aberto={formulario !== null}
        onAbertoChange={(aberto) => !aberto && setFormulario(null)}
      >
        <DominioForm
          dominio={noFormulario === "novo" ? null : noFormulario}
          onSalvo={() => {
            setFormulario(null)
            lista.recarregar()
          }}
        />
      </FormDialog>
      <ConfirmarDialog
        aberto={removendo !== null}
        onFechar={() => setRemovendo(null)}
        titulo="Remover este domínio?"
        descricao={`"${aRemover?.nome}" deixará de existir. Não é possível desfazer.`}
        rotuloConfirmar="Remover"
        errosPorStatus={{ 409: "Há ativos vinculados a este domínio. Mova-os antes de remover." }}
        destrutivo
        onConfirmar={async () => {
          if (!removendo) return
          await removerDominio(removendo.id)
          avisar("Domínio removido.")
          lista.recarregar()
        }}
      />
    </Conteudo>
  )
}
