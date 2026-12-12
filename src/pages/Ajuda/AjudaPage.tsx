import { PageHeader } from "@/components/common/PageHeader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const topicos = [
  {
    titulo: "Catálogo de ativos",
    descricao:
      "Cadastre painéis, modelos, agentes e demais componentes. Todo ativo nasce como Rascunho e quem o cadastra passa a ser o Owner. Use os atalhos e filtros para achar os seus ativos e as pendências.",
  },
  {
    titulo: "Papéis",
    descricao:
      "Owner responde pelo ativo, gerencia papéis e registra decisões. Steward cuida da qualidade e do uso correto dos dados. Responsável Técnico mantém o cadastro e o questionário. Consumidor usa o ativo. Ativos sem Owner aparecem como pendência.",
  },
  {
    titulo: "Questionário de avaliação",
    descricao:
      "São seis perguntas sobre uso de IA, modelo fundacional, dados pessoais, contato com o cliente e supervisão. Dá para salvar aos poucos, mas a aprovação exige todas as respostas.",
  },
  {
    titulo: "Decisões",
    descricao:
      "O Owner registra decisões com justificativa: aprovar, rejeitar, aceitar risco ou solicitar adequações. O histórico não pode ser editado nem apagado.",
  },
  {
    titulo: "Situação do ativo",
    descricao:
      "Rascunho vira Inventariado quando o Owner aprova ou aceita o risco. Ativos que saem de uso são marcados como Descontinuado e ficam só para consulta, sem volta.",
  },
  {
    titulo: "Administração",
    descricao:
      "Admins gerenciam pessoas, domínios, modelos e tecnologias, definem a trilha de governança e consultam a auditoria, que registra quem alterou o quê e quando.",
  },
  {
    titulo: "Trilha de governança",
    descricao:
      "Indica o nível de acompanhamento do ativo: Simplificada, Assistida ou Orquestrada. Hoje um Admin define a trilha e escreve a explicação, que aparece na visão geral do ativo.",
  },
  {
    titulo: "Sua senha",
    descricao:
      "Troque a senha recebida no cadastro em Minha conta, no menu com o seu nome. Se esquecer a senha, fale com um Admin.",
  },
]

export default function AjudaPage() {
  return (
    <>
      <PageHeader title="Ajuda" description="Entenda como usar a plataforma Orion." />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {topicos.map((topico) => (
          <Card key={topico.titulo}>
            <CardHeader>
              <CardTitle>{topico.titulo}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{topico.descricao}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
