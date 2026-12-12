import type { FormEvent } from "react"
import { KeyRound, Library, Loader2 } from "lucide-react"
import { Link } from "react-router"
import { ErroBanner } from "@/components/common/ErroBanner"
import { PageHeader } from "@/components/common/PageHeader"
import { TextoField } from "@/components/common/TextoField"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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

  const dados = [
    ["Nome", usuario.nome],
    ["E-mail", usuario.email],
    ["Área", usuario.area ?? "—"],
    ["Perfil no sistema", usuario.papel_sistema === "Admin" ? "Admin" : "Usuário"],
  ]

  return (
    <>
      <PageHeader title="Minha conta" description="Seus dados de acesso ao Orion." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dados pessoais</CardTitle>
            <CardDescription>Para corrigir algum dado, fale com um Admin.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <dl className="grid gap-4 sm:grid-cols-2">
              {dados.map(([rotulo, valor]) => (
                <div key={rotulo} className="grid content-start gap-1">
                  <dt className="text-xs text-muted-foreground">{rotulo}</dt>
                  <dd className="text-sm break-words">{valor}</dd>
                </div>
              ))}
            </dl>
            <div>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link to={linkCatalogo({ pessoa_id: usuario.id })} />}
              >
                <Library /> Ver meus ativos
              </Button>
            </div>
          </CardContent>
        </Card>
        <TrocarSenhaCard usuario={usuario} />
      </div>
    </>
  )
}

function TrocarSenhaCard({ usuario }: { usuario: Usuario }) {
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
    <Card>
      <CardHeader>
        <CardTitle>Trocar senha</CardTitle>
        <CardDescription>
          Os outros aparelhos em que você entrou precisarão da nova senha.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={salvar} className="grid gap-5">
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
          <div>
            <Button type="submit" disabled={form.enviando}>
              {form.enviando ? <Loader2 className="animate-spin" /> : <KeyRound />} Alterar senha
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
