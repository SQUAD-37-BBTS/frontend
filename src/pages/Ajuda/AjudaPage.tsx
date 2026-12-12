import { Link } from "react-router"
import { Campo, Conteudo, TituloDaPagina } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"

/** O caminho de todo ativo, na ordem em que acontece. */
const passos = [
  {
    titulo: "Owner",
    texto:
      "Quem cadastra o ativo passa a ser o Owner: responde por ele, gerencia os papéis e registra as decisões. O ativo nasce como Rascunho.",
  },
  {
    titulo: "Questionário",
    texto:
      "São seis perguntas sobre uso de IA, modelo fundacional, dados pessoais, contato com o cliente e supervisão. Dá para salvar aos poucos, mas a aprovação exige todas as respostas.",
  },
  {
    titulo: "Decisão",
    texto:
      "O Owner registra a decisão com uma justificativa. Quando ele aprova ou aceita o risco, o ativo passa de Rascunho a Inventariado.",
  },
]

interface Topico {
  titulo: string
  descricao: string
  link?: { to: string; texto: string }
}

const topicos: Topico[] = [
  {
    titulo: "Catálogo de ativos",
    descricao:
      "Cadastre painéis, modelos, agentes e demais componentes. Use os atalhos e filtros para achar os seus ativos e as pendências.",
  },
  {
    titulo: "Papéis",
    descricao:
      "Owner responde pelo ativo, gerencia papéis e registra decisões. Steward cuida da qualidade e do uso correto dos dados. Responsável Técnico mantém o cadastro e o questionário. Consumidor usa o ativo. Ativos sem Owner aparecem como pendência.",
    link: { to: "/responsaveis", texto: "Ver responsáveis" },
  },
  {
    titulo: "Decisões",
    descricao:
      "São quatro resultados: aprovar, rejeitar, aceitar risco ou solicitar adequações, sempre com justificativa. O histórico não pode ser editado nem apagado.",
  },
  {
    titulo: "Situação do ativo",
    descricao:
      "Rascunho vira Inventariado quando o Owner aprova ou aceita o risco. Ativos que saem de uso são marcados como Descontinuado e ficam só para consulta, sem volta.",
  },
  {
    titulo: "Trilha de governança",
    descricao:
      "Indica o nível de acompanhamento do ativo: Simplificada, Assistida ou Orquestrada. Hoje um Admin define a trilha e escreve a explicação, que aparece na visão geral do ativo.",
  },
  {
    titulo: "Administração",
    descricao:
      "Admins gerenciam pessoas, domínios, modelos e tecnologias, definem a trilha de governança e consultam a auditoria, que registra quem alterou o quê e quando.",
  },
  {
    titulo: "Sua senha",
    descricao:
      "Troque a senha recebida no cadastro em Minha conta, no menu com o seu nome. Se esquecer a senha, fale com um Admin.",
    link: { to: "/minha-conta", texto: "Trocar a senha" },
  },
]

export default function AjudaPage() {
  return (
    <>
      <Campo className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
        <div className="lg:sticky lg:top-24">
          <TituloDaPagina>Ajuda</TituloDaPagina>
          <p className="mt-2 text-base">Entenda como usar a plataforma Orion.</p>
          <p className="mt-8 max-w-md text-base text-pretty">
            Todo ativo tem três estrelas, como as Três Marias no cinturão de Órion. Cada uma acende
            quando um passo é resolvido. Com as três acesas, o ativo está inventariado e sem
            pendências.
          </p>
          <Button
            className="mt-8"
            nativeButton={false}
            render={<Link to="/catalogo-ativos" viewTransition />}
          >
            Abrir o catálogo
          </Button>
        </div>
        <ol>
          {passos.map((passo, i) => (
            <li key={passo.titulo} className="relative flex gap-6 pb-14 last:pb-0 sm:gap-8">
              {/* O caminho até a próxima estrela. */}
              {i < passos.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-16 bottom-0 left-8 w-px -translate-x-1/2 bg-border sm:top-20 sm:left-10"
                >
                  <span className="riscar-ao-rolar absolute inset-0 bg-primary" />
                </span>
              )}
              <span
                aria-hidden
                className="relative size-16 shrink-0 rounded-full border-[1.5px] border-input sm:size-20"
              >
                <span className="acender-ao-rolar absolute inset-[7%] rounded-full bg-primary" />
              </span>
              <div className="max-w-md pt-4 sm:pt-6">
                <h2 className="titulo-secao">{passo.titulo}</h2>
                <p className="mt-2 text-base text-pretty">{passo.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </Campo>

      <Conteudo>
        <ul className="divide-y">
          {topicos.map(({ titulo, descricao, link }) => (
            <li
              key={titulo}
              className="grid gap-x-16 gap-y-2 py-7 first:pt-2 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
            >
              <h2 className="titulo-secao">{titulo}</h2>
              <div className="max-w-2xl">
                <p className="text-base text-pretty">{descricao}</p>
                {link && (
                  <Link
                    to={link.to}
                    viewTransition
                    className="mt-3 inline-block rounded-sm text-base text-primary underline decoration-current/35 underline-offset-4 hover:decoration-current"
                  >
                    {link.texto}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Conteudo>
    </>
  )
}
