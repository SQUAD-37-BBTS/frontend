import { EscolhaField } from "@/components/common/EscolhaField"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { TextoField } from "@/components/common/TextoField"
import { useFormulario } from "@/hooks/use-formulario"
import { avisar } from "@/lib/avisos"
import { criarPessoa, editarPessoa } from "@/services/adminService"
import type { PapelSistema, Pessoa } from "@/types"

const papeisSistema = [
  {
    value: "Usuario",
    label: "Usuário",
    descricao: "Cadastra ativos e cuida daqueles em que tem um papel.",
  },
  {
    value: "Admin",
    label: "Admin",
    descricao: "Gerencia pessoas, domínios, modelos e todos os ativos.",
  },
]

interface FormProps {
  /** Ausente no cadastro. */
  pessoa: Pessoa | null
  /** A própria conta: não pode perder o perfil de Admin por engano. */
  propriaConta: boolean
  onSalvo: () => void
}

function PessoaForm({ pessoa, propriaConta, onSalvo }: FormProps) {
  const form = useFormulario({
    nome: pessoa?.nome ?? "",
    email: pessoa?.email ?? "",
    area: pessoa?.area ?? "",
    papel_sistema: pessoa?.papel_sistema ?? "Usuario",
    senha: "",
  })
  const { valores, set } = form

  const salvar = () => {
    const nome = valores.nome.trim()
    const email = valores.email.trim().toLowerCase()
    if (!nome || !email || (!pessoa && !valores.senha)) {
      return form.setErro(
        pessoa
          ? "Informe nome e e-mail para continuar."
          : "Informe nome, e-mail e senha inicial para continuar.",
      )
    }
    if (!pessoa && valores.senha.length < 8) {
      return form.setErro("A senha inicial deve ter pelo menos 8 caracteres.")
    }

    const dados = {
      nome,
      email,
      area: valores.area.trim() || null,
      papel_sistema: valores.papel_sistema as PapelSistema,
    }
    void form.enviar(
      async () => {
        if (pessoa) await editarPessoa(pessoa.id, dados)
        else await criarPessoa({ ...dados, senha: valores.senha })
        avisar(pessoa ? "Alterações salvas." : "Pessoa cadastrada.")
        onSalvo()
      },
      "salvar a pessoa",
      { 409: "Já existe uma pessoa com este e-mail." },
    )
  }

  return (
    <FormularioModal
      titulo={pessoa ? "Editar pessoa" : "Novo responsável"}
      descricao={
        pessoa
          ? "As mudanças ficam registradas na auditoria."
          : "Cadastre uma pessoa para assumir papéis nos ativos e acessar o sistema."
      }
      onEnviar={salvar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar={pessoa ? "Salvar alterações" : "Cadastrar responsável"}
      bloqueado={!!pessoa && !form.alterado}
    >
      <TextoField
        id="nome"
        label="Nome"
        required
        maxLength={150}
        placeholder="Nome completo"
        value={valores.nome}
        onChange={set("nome")}
      />
      <TextoField
        id="email"
        label="E-mail"
        type="email"
        required
        maxLength={255}
        placeholder="nome@empresa.com.br"
        value={valores.email}
        onChange={set("email")}
        descricao={pessoa ? "É o e-mail usado para entrar no sistema." : undefined}
      />
      <TextoField
        id="area"
        label="Área"
        maxLength={150}
        placeholder="Ex.: Dados e IA"
        value={valores.area}
        onChange={set("area")}
      />
      <EscolhaField
        id="papel_sistema"
        label="Perfil no sistema"
        options={papeisSistema}
        value={valores.papel_sistema}
        onChange={(v) => set("papel_sistema")(v as PapelSistema)}
        disabled={propriaConta}
        descricao={propriaConta ? "Só outro Admin pode alterar o seu perfil." : undefined}
      />
      {!pessoa && (
        <TextoField
          id="senha"
          label="Senha inicial"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Mínimo de 8 caracteres"
          value={valores.senha}
          onChange={set("senha")}
          descricao="Peça para a pessoa trocá-la no primeiro acesso, em Minha conta."
        />
      )}
    </FormularioModal>
  )
}

interface Props extends FormProps {
  aberto: boolean
  onAbertoChange: (aberto: boolean) => void
}

export function PessoaDialog({ aberto, onAbertoChange, onSalvo, ...props }: Props) {
  return (
    <FormDialog aberto={aberto} onAbertoChange={onAbertoChange}>
      <PessoaForm
        {...props}
        onSalvo={() => {
          onAbertoChange(false)
          onSalvo()
        }}
      />
    </FormDialog>
  )
}
