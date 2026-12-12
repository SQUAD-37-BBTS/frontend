import { useRef, useState, type FormEvent } from "react"
import { isAxiosError } from "axios"
import { Navigate, useLocation } from "react-router"
import { Eye, EyeOff } from "lucide-react"
import logoNoAzul from "@/assets/bbts-logo.svg"
import logo from "@/assets/bbts-logo-v2.svg"
import { ErroBanner } from "@/components/common/ErroBanner"
import { TextoField } from "@/components/common/TextoField"
import { Carregando } from "@/components/marca/Cinturao"
import { Constelacao } from "@/components/marca/Constelacao"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/AuthContext"
import { useTituloDaAba } from "@/hooks/use-titulo"
import { cn } from "@/lib/utils"

function mensagemDeErro(erro: unknown) {
  if (!isAxiosError(erro) || !erro.response) {
    return "Não foi possível conectar ao servidor. Tente novamente."
  }
  switch (erro.response.status) {
    case 401:
      return "E-mail ou senha incorretos."
    case 429:
      return "Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente."
    case 400:
      return "Informe um e-mail válido e a senha."
    case 503:
    case 504:
      return "Serviço temporariamente indisponível. Tente novamente em instantes."
    default:
      return "Não foi possível entrar. Tente novamente."
  }
}

const LEMA = "Todo ativo de IA com Owner, avaliação e decisão"

export default function LoginPage() {
  const { status, login } = useAuth()
  const location = useLocation()
  // Volta para onde a pessoa estava, com os filtros e a aba que estavam no endereço.
  const origem = (location.state as { from?: { pathname: string; search: string } } | null)?.from
  const destino = origem ? `${origem.pathname}${origem.search}` : "/"
  useTituloDaAba("Entrar")

  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const campoSenha = useRef<HTMLInputElement>(null)

  if (status === "autenticado") return <Navigate to={destino} replace />

  const entrar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErro(null)
    setEnviando(true)
    try {
      await login(email, senha)
    } catch (e) {
      setErro(mensagemDeErro(e))
      setSenha("")
      setEnviando(false)
      campoSenha.current?.focus()
    }
  }

  return (
    <div className="grid min-h-svh max-md:grid-rows-[auto_1fr] md:grid-cols-[minmax(26rem,5fr)_7fr]">
      <main className="flex flex-col bg-background px-6 pt-8 pb-10 max-md:z-10 max-md:-mt-5 max-md:rounded-t-2xl sm:px-12 md:py-10">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
          <Marca logo={logo} className="max-md:hidden" />
          <div className="md:my-auto md:pt-10 md:pb-16">
            <h1 className="titulo-pagina">Entrar no Orion</h1>
            <p className="mt-2 text-base text-pretty text-muted-foreground md:hidden">{LEMA}.</p>

            <form onSubmit={(e) => void entrar(e)} className="mt-8 grid gap-5">
              <TextoField
                id="email"
                name="email"
                label="E-mail corporativo"
                type="email"
                autoComplete="username"
                placeholder="nome@bbts.com.br"
                required
                autoFocus
                className="h-12 md:h-12"
                value={email}
                onChange={setEmail}
              />
              <Field>
                <FieldLabel htmlFor="senha">
                  Senha<span className="text-destructive">*</span>
                </FieldLabel>
                <div className="relative">
                  <Input
                    ref={campoSenha}
                    id="senha"
                    name="senha"
                    type={mostrarSenha ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    className="h-12 pr-12 md:h-12"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 right-1 my-auto text-muted-foreground"
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    onClick={() => setMostrarSenha((v) => !v)}
                  >
                    {mostrarSenha ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </Field>
              {erro && <ErroBanner mensagem={erro} />}
              <Button type="submit" size="lg" className="mt-1 w-full" disabled={enviando}>
                {enviando && <Carregando />} {enviando ? "Entrando..." : "Entrar"}
              </Button>
              <p className="text-muted-foreground">Esqueceu a senha? Fale com um Admin do Orion.</p>
            </form>
          </div>
        </div>
      </main>

      {/* No celular, o campo azul vira uma faixa no topo, com o cinturão de perto. */}
      <div
        data-tom="azul"
        className="flex flex-col overflow-hidden bg-background text-foreground max-md:relative max-md:order-first max-md:h-56 max-md:px-6 max-md:pt-6 md:sticky md:top-0 md:h-svh md:gap-10 md:p-12 lg:p-14"
      >
        <Marca logo={logoNoAzul} className="relative md:hidden" />
        <div className="flex min-h-0 flex-1 items-center justify-center max-md:absolute max-md:inset-0">
          <Constelacao className="max-md:w-[135%] max-md:shrink-0 max-md:translate-x-[19%] max-md:translate-y-[4%] md:size-full md:max-h-[44rem]" />
        </div>
        <p className="titulo-pagina max-w-lg text-balance max-md:hidden">{LEMA}</p>
      </div>
    </div>
  )
}

function Marca({ logo, className }: { logo: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <img src={logo} alt="BBTS" width={81} height={24} />
      <span className="font-heading text-xl font-semibold">Orion</span>
    </div>
  )
}
