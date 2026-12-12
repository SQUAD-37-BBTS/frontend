import type { FormEvent } from "react"
import { Library } from "lucide-react"
import { Link } from "react-router"
import { ErroBanner } from "@/components/common/ErroBanner"
import { Conteudo, PageHeader } from "@/components/common/PageHeader"
import { AvatarDaPessoa } from "@/components/common/Pessoa"
import { Secao } from "@/components/common/Secao"
import { TextoField } from "@/components/common/TextoField"
import { Carregando } from "@/components/marca/Cinturao"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useFormulario } from "@/hooks/use-formulario"
import { alertar, avisar } from "@/lib/avisos"
import { linkCatalogo } from "@/lib/catalogo"
import { alterarSenha } from "@/services/adminService"
import type { Usuario } from "@/types"

const vazio = { atual: "", nova: "", repetida: "" }

export default function MinhaContaPage() {
  const { usuario } = useAuth()
  if (!usuario) return null
  const admin = usuario.papel_sistema === "Admin"

  return (
    <Conteudo>
      <PageHeader title="Minha conta" description="Seus dados de acesso ao Orion e a sua senha." />
      <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_28rem]">
        <Secao
          titulo="Dados pessoais"
          descricao={
            admin ? (
              <>
                Para corrigir algum dado, edite o seu cadastro em{" "}
                <Link
                  to={`/responsaveis?busca=${encodeURIComponent(usuario.email)}`}
                  viewTransition
                  className="rounded-sm text-primary underline decoration-current/35 underline-offset-4 hover:decoration-current"
                >
                  Responsáveis
                </Link>
                .
              </>
            ) : (
              "Para corrigir algum dado, fale com um Admin."
            )
          }
        >
          <div className="flex items-center gap-4 pt-2 pb-6">
            <AvatarDaPessoa nome={usuario.nome} size="lg" />
            <div className="min-w-0">
              <p className="titulo-item break-words">{usuario.nome}</p>
              <p className="break-words text-muted-foreground">{usuario.email}</p>
            </div>
          </div>
          <dl className="divide-y border-y">
            {[
              ["Área", usuario.area ?? "—"],
              ["Perfil no sistema", admin ? "Admin" : "Usuário"],
            ].map(([rotulo, valor]) => (
              <div key={rotulo} className="grid grid-cols-[2fr_3fr] gap-4 py-3.5">
                <dt className="text-muted-foreground">{rotulo}</dt>
                <dd className="min-w-0 break-words">{valor}</dd>
              </div>
            ))}
          </dl>
          <Button
            variant="outline"
            className="mt-6"
            nativeButton={false}
            render={<Link to={linkCatalogo({ pessoa_id: usuario.id })} viewTransition />}
          >
            <Library /> Ver meus ativos
          </Button>
        </Secao>
        <TrocarSenha usuario={usuario} />
      </div>
    </Conteudo>
  )
}

function TrocarSenha({ usuario }: { usuario: Usuario }) {
  const { login, logout } = useAuth()
  const form = useFormulario(vazio)
  const { valores, set } = form

  const salvar = (event: FormEvent) => {
    event.preventDefault()
    if (valores.nova.length < 8) {
      return form.setErro("A nova senha deve ter pelo menos 8 caracteres.")
    }
    if (valores.nova !== valores.repetida) return form.setErro("As senhas novas não são iguais.")
    if (valores.nova === valores.atual) {
      return form.setErro("A nova senha precisa ser diferente da atual.")
    }
    void form.enviar(
      async () => {
        await alterarSenha(valores.atual, valores.nova)
        // A API encerra todas as sessões, inclusive esta: entra de novo com a nova senha.
        try {
          await login(usuario.email, valores.nova)
          form.reiniciar(vazio)
          avisar("Senha alterada. As outras sessões foram encerradas.")
        } catch {
          alertar("Senha alterada", "Entre novamente com a nova senha.")
          await logout()
        }
      },
      "alterar a senha",
      { 401: "Senha atual incorreta." },
    )
  }

  return (
    <Secao
      titulo="Trocar senha"
      descricao="Os outros aparelhos em que você entrou precisarão da nova senha."
    >
      <form onSubmit={salvar} className="grid gap-5 pt-2">
        {/* Ajuda o gerenciador de senhas a atualizar a conta certa. */}
        <input type="hidden" name="username" autoComplete="username" value={usuario.email} />
        <TextoField
          id="senha-atual"
          label="Senha atual"
          type="password"
          required
          autoComplete="current-password"
          value={valores.atual}
          onChange={set("atual")}
        />
        <TextoField
          id="senha-nova"
          label="Nova senha"
          type="password"
          required
          autoComplete="new-password"
          value={valores.nova}
          onChange={set("nova")}
          descricao="Mínimo de 8 caracteres."
        />
        <TextoField
          id="senha-repetida"
          label="Repita a nova senha"
          type="password"
          required
          autoComplete="new-password"
          value={valores.repetida}
          onChange={set("repetida")}
        />
        {form.erro && <ErroBanner mensagem={form.erro} />}
        <Button type="submit" className="max-sm:w-full sm:justify-self-start" disabled={form.enviando}>
          {form.enviando && <Carregando />} Alterar senha
        </Button>
      </form>
    </Secao>
  )
}
