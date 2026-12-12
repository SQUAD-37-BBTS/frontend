import { useState } from "react"
import { Plus } from "lucide-react"
import { useNavigate } from "react-router"
import { BuscaField } from "@/components/common/BuscaField"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { Carregando } from "@/components/marca/Cinturao"
import { Button } from "@/components/ui/button"
import { useFormulario } from "@/hooks/use-formulario"
import { papelDescricao } from "@/lib/ativos"
import { alertar, avisar } from "@/lib/avisos"
import { cn } from "@/lib/utils"
import { adicionarPapel, criarAtivo } from "@/services/ativosService"
import { fontePessoasAtivas } from "@/services/opcoes"
import { faltaNoCadastro, paraApi, type ValoresAtivo } from "./cadastro"
import { CamposClassificacao, CamposIdentificacao } from "./CamposDoAtivo"

interface Valores extends ValoresAtivo {
  steward_id: string
  responsavel_tecnico_id: string
}

const vazio: Valores = {
  nome: "",
  tipo_componente: "",
  dominio_id: "",
  descricao: "",
  objetivo: "",
  criticidade: "",
  usa_cloud: "Nao",
  steward_id: "",
  responsavel_tecnico_id: "",
}

const etapas = [
  { title: "Identificação", description: "Dados básicos do componente." },
  { title: "Classificação", description: "Finalidade, criticidade e uso de cloud." },
  {
    title: "Responsáveis",
    description: "Você será registrado como Owner. Indique os demais responsáveis, se já souber.",
  },
]

interface Criado {
  id: string
  nome: string
}

function NovoAtivoForm({ onCriado }: { onCriado: (ativo: Criado) => void }) {
  const [atual, setAtual] = useState(0)
  const form = useFormulario(vazio)
  const { valores, set } = form
  const ultima = atual === etapas.length - 1

  const criar = async () => {
    // Na criação, campo vazio simplesmente não é enviado.
    const { descricao, objetivo, criticidade, ...dados } = paraApi(valores)
    const ativo = await criarAtivo({
      ...dados,
      ...(descricao && { descricao }),
      ...(objetivo && { objetivo }),
      ...(criticidade && { criticidade }),
    })

    // O ativo já existe: falha ao atribuir papéis não deve duplicar o cadastro.
    const papeis = [
      { id: valores.steward_id, tipo: "Steward" as const },
      { id: valores.responsavel_tecnico_id, tipo: "Responsavel_Tecnico" as const },
    ].filter((p) => p.id)
    const resultados = await Promise.allSettled(
      papeis.map((p) => adicionarPapel(ativo.id, p.id, p.tipo)),
    )
    if (resultados.some((r) => r.status === "rejected")) {
      alertar(
        "Ativo cadastrado sem todos os responsáveis",
        "Não foi possível atribuir todos os papéis. Adicione-os na aba Papéis.",
      )
    } else {
      avisar("Ativo cadastrado. Agora responda o questionário.")
    }
    onCriado({ id: ativo.id, nome: ativo.nome })
  }

  /** Voltar é livre; seguir exige os dados obrigatórios, que estão na primeira etapa. */
  const irPara = (etapa: number) => {
    const falta = etapa > atual ? faltaNoCadastro(valores) : null
    form.setErro(falta)
    if (!falta) setAtual(etapa)
  }

  const avancar = () => {
    if (!ultima) return irPara(atual + 1)
    const falta = faltaNoCadastro(valores)
    if (falta) return form.setErro(falta)
    void form.enviar(criar, "cadastrar o ativo")
  }

  return (
    <FormularioModal
      titulo="Novo ativo"
      descricao={etapas[atual].description}
      topo={<Etapas atual={atual} onIr={irPara} desabilitadas={form.enviando} />}
      onEnviar={avancar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar="Cadastrar ativo"
      rodape={
        <div className="flex w-full flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            className="px-2 sm:mr-auto sm:-ml-2"
            onClick={form.cancelar}
            disabled={form.enviando}
          >
            Cancelar
          </Button>
          {atual > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => irPara(atual - 1)}
              disabled={form.enviando}
            >
              Voltar
            </Button>
          )}
          <Button type="submit" className="max-sm:flex-1" disabled={form.enviando}>
            {form.enviando && <Carregando />} {ultima ? "Cadastrar ativo" : "Próximo"}
          </Button>
        </div>
      }
    >
      {atual === 0 && <CamposIdentificacao valores={valores} set={set} />}
      {atual === 1 && <CamposClassificacao valores={valores} set={set} />}
      {atual === 2 && (
        <>
          <BuscaField
            id="steward_id"
            label="Steward"
            fonte={fontePessoasAtivas}
            value={valores.steward_id}
            onChange={set("steward_id")}
            placeholder="Digite o nome ou o e-mail"
            descricao={papelDescricao.Steward}
          />
          <BuscaField
            id="responsavel_tecnico_id"
            label="Responsável Técnico"
            fonte={fontePessoasAtivas}
            value={valores.responsavel_tecnico_id}
            onChange={set("responsavel_tecnico_id")}
            placeholder="Digite o nome ou o e-mail"
            descricao={papelDescricao.Responsavel_Tecnico}
          />
        </>
      )}
    </FormularioModal>
  )
}

interface EtapasProps {
  atual: number
  onIr: (etapa: number) => void
  desabilitadas: boolean
}

/** Onde a pessoa está no cadastro. O nome de cada etapa leva a ela. */
function Etapas({ atual, onIr, desabilitadas }: EtapasProps) {
  return (
    <>
      <ol className="grid grid-cols-3 gap-2">
        {etapas.map(({ title }, i) => (
          <li key={title}>
            <button
              type="button"
              aria-current={i === atual ? "step" : undefined}
              disabled={desabilitadas}
              onClick={() => onIr(i)}
              className={cn(
                "grid w-full cursor-pointer gap-2 rounded-sm pb-1 text-left text-xs transition-colors hover:text-foreground sm:text-sm",
                i === atual ? "font-medium" : "text-muted-foreground",
              )}
            >
              <span aria-hidden className="h-1 overflow-hidden rounded-full bg-border">
                <span
                  className={cn(
                    "block h-full origin-left rounded-full bg-primary transition-[scale] duration-300",
                    i > atual && "scale-x-0",
                  )}
                />
              </span>
              {title}
            </button>
          </li>
        ))}
      </ol>
      <p className="sr-only" aria-live="polite">
        Etapa {atual + 1} de {etapas.length}: {etapas[atual].title}
      </p>
    </>
  )
}

/** Cadastro em três etapas. Ao salvar, abre o questionário, que é o próximo passo. */
export function NovoAtivoDialog() {
  const [aberto, setAberto] = useState(false)
  const navigate = useNavigate()

  return (
    <>
      <Button onClick={() => setAberto(true)}>
        <Plus /> Novo ativo
      </Button>
      <FormDialog aberto={aberto} onAbertoChange={setAberto} className="sm:max-w-2xl">
        <NovoAtivoForm
          onCriado={({ id, nome }) => {
            setAberto(false)
            void navigate(`/catalogo-ativos/${id}?aba=questionario`, {
              state: { nome, situacao: "Rascunho" },
            })
          }}
        />
      </FormDialog>
    </>
  )
}
