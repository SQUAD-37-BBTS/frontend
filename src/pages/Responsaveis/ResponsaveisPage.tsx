import { useState } from "react"
import { Library, Pencil, Plus, UserCheck, UserX } from "lucide-react"
import { Link } from "react-router"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { DataTable, type Column } from "@/components/common/DataTable"
import { MenuDeAcoes } from "@/components/common/MenuDeAcoes"
import { PageHeader } from "@/components/common/PageHeader"
import { SelectField } from "@/components/common/SelectField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/AuthContext"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import { avisar } from "@/lib/avisos"
import { linkCatalogo } from "@/lib/catalogo"
import { editarPessoa, listarPessoas } from "@/services/adminService"
import type { Pessoa } from "@/types"
import { DesativarPessoaDialog } from "./DesativarPessoaDialog"
import { PessoaDialog } from "./PessoaDialog"

const FILTROS = ["ativo"] as const

const opcoesSituacao = [
  { value: "true", label: "Ativas" },
  { value: "false", label: "Desativadas" },
]

const columns: Column<Pessoa>[] = [
  {
    id: "nome",
    header: "Nome",
    cell: (pessoa) => <span className="font-medium">{pessoa.nome}</span>,
  },
  { id: "email", header: "E-mail", cell: (pessoa) => pessoa.email },
  { id: "area", header: "Área", cell: (pessoa) => pessoa.area ?? "—" },
  {
    id: "perfil",
    header: "Perfil no sistema",
    cell: (pessoa) => (
      <Badge variant={pessoa.papel_sistema === "Admin" ? "info" : "neutro"}>
        {pessoa.papel_sistema === "Admin" ? "Admin" : "Usuário"}
      </Badge>
    ),
  },
  {
    id: "situacao",
    header: "Situação",
    cell: (pessoa) => (
      <Badge variant={pessoa.ativo ? "sucesso" : "outline"}>
        {pessoa.ativo ? "Ativa" : "Desativada"}
      </Badge>
    ),
  },
]

export default function ResponsaveisPage() {
  const { usuario, recarregarUsuario } = useAuth()
  const isAdmin = usuario?.papel_sistema === "Admin"
  const lista = useListaPaginada(listarPessoas, "carregar as pessoas", { filtros: FILTROS })
  // "nova" abre o cadastro; uma pessoa abre a edição.
  const [formulario, setFormulario] = useState<Pessoa | "nova" | null>(null)
  const [desativando, setDesativando] = useState<Pessoa | null>(null)
  const [reativando, setReativando] = useState<Pessoa | null>(null)
  const editada = formulario === "nova" ? null : formulario

  return (
    <>
      <PageHeader
        title="Responsáveis"
        description="Pessoas que podem assumir papéis (Owner, Steward, Responsável Técnico, Consumidor) nos ativos."
        actions={
          isAdmin && (
            <Button onClick={() => setFormulario("nova")}>
              <Plus /> Novo responsável
            </Button>
          )
        }
      />

      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(pessoa) => pessoa.id}
        searchPlaceholder="Pesquisar por nome ou e-mail"
        filtros={
          <div className="w-full sm:max-w-56">
            <SelectField
              id="filtro-ativo"
              label="Situação"
              options={opcoesSituacao}
              value={lista.filtros.ativo ?? ""}
              onChange={(v) => lista.setFiltros({ ativo: v })}
              opcaoVazia="Todas"
            />
          </div>
        }
        acoes={(pessoa) => (
          <MenuDeAcoes rotulo={`Ações de ${pessoa.nome}`}>
            <DropdownMenuItem render={<Link to={linkCatalogo({ pessoa_id: pessoa.id })} />}>
              <Library /> Ver ativos
            </DropdownMenuItem>
            {isAdmin && (
              <>
                <DropdownMenuItem onClick={() => setFormulario(pessoa)}>
                  <Pencil /> Editar
                </DropdownMenuItem>
                {!pessoa.ativo ? (
                  <DropdownMenuItem onClick={() => setReativando(pessoa)}>
                    <UserCheck /> Reativar
                  </DropdownMenuItem>
                ) : (
                  // Desativar a própria conta encerraria o acesso de quem está usando.
                  pessoa.id !== usuario?.id && (
                    <DropdownMenuItem variant="destructive" onClick={() => setDesativando(pessoa)}>
                      <UserX /> Desativar
                    </DropdownMenuItem>
                  )
                )}
              </>
            )}
          </MenuDeAcoes>
        )}
        emptyTitle={lista.filtrando ? "Nenhuma pessoa encontrada" : "Nenhuma pessoa cadastrada"}
        emptyDescription={
          lista.filtrando
            ? "Ajuste a busca ou o filtro."
            : "As pessoas aparecerão aqui quando forem cadastradas por um Admin."
        }
      />

      <PessoaDialog
        pessoa={editada}
        propriaConta={editada?.id === usuario?.id}
        aberto={formulario !== null}
        onAbertoChange={(aberto) => !aberto && setFormulario(null)}
        onSalvo={() => {
          lista.recarregar()
          // O nome no cabeçalho vem da sessão.
          if (editada?.id === usuario?.id) void recarregarUsuario()
        }}
      />
      <DesativarPessoaDialog
        pessoa={desativando}
        onFechar={() => setDesativando(null)}
        onDesativada={lista.recarregar}
      />
      <ConfirmarDialog
        aberto={reativando !== null}
        onFechar={() => setReativando(null)}
        titulo="Reativar esta pessoa?"
        descricao={
          reativando &&
          `${reativando.nome} voltará a acessar o sistema com a mesma senha e os papéis que já tinha.`
        }
        rotuloConfirmar="Reativar"
        onConfirmar={async () => {
          if (!reativando) return
          await editarPessoa(reativando.id, { ativo: true })
          avisar("Pessoa reativada.")
          lista.recarregar()
        }}
      />
    </>
  )
}
