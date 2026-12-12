import { useState } from "react"
import { Check, ChevronLeft, ChevronRight, Loader2, Plus } from "lucide-react"
import { useNavigate } from "react-router"
import { BuscaField } from "@/components/common/BuscaField"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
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

function NovoAtivoForm({ onCriado }: { onCriado: (id: string) => void }) {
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
    onCriado(ativo.id)
  }

  const avancar = () => {
    const falta = faltaNoCadastro(valores)
    form.setErro(falta)
    if (falta) return
    if (ultima) void form.enviar(criar, "cadastrar o ativo")
    else setAtual((e) => e + 1)
  }

  return (
    <FormularioModal
      titulo="Novo ativo"
      descricao={`Etapa ${atual + 1} de ${etapas.length}: ${etapas[atual].title}`}
      onEnviar={avancar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar="Cadastrar ativo"
      rodape={
        <>
          <Button
            type="button"
            variant="ghost"
            className="sm:mr-auto"
            onClick={form.cancelar}
            disabled={form.enviando}
          >
            Cancelar
          </Button>
          {atual > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                form.setErro(null)
                setAtual((e) => e - 1)
              }}
              disabled={form.enviando}
            >
              <ChevronLeft /> Voltar
            </Button>
          )}
          <Button type="submit" disabled={form.enviando}>
            {ultima ? (
              <>
                {form.enviando ? <Loader2 className="animate-spin" /> : <Check />} Cadastrar ativo
              </>
            ) : (
              <>
                Próximo <ChevronRight />
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="grid gap-3">
        <Progress
          value={((atual + 1) / etapas.length) * 100}
          aria-label="Progresso do cadastro"
        />
        <ol className="grid grid-cols-3 gap-2">
          {etapas.map((etapa, index) => {
            const feita = index < atual
            const ativa = index === atual
            return (
              <li
                key={etapa.title}
                aria-current={ativa ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 text-xs",
                  ativa ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                    (feita || ativa) && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {feita ? <Check className="size-3" /> : index + 1}
                </span>
                <span className="hidden truncate sm:inline">{etapa.title}</span>
              </li>
            )
          })}
        </ol>
      </div>

      <p className="text-sm text-muted-foreground">{etapas[atual].description}</p>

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
            descricao={papelDescricao.Steward}
          />
          <BuscaField
            id="responsavel_tecnico_id"
            label="Responsável Técnico"
            fonte={fontePessoasAtivas}
            value={valores.responsavel_tecnico_id}
            onChange={set("responsavel_tecnico_id")}
            descricao={papelDescricao.Responsavel_Tecnico}
          />
        </>
      )}
    </FormularioModal>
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
          onCriado={(id) => {
            setAberto(false)
            void navigate(`/catalogo-ativos/${id}?aba=questionario`)
          }}
        />
      </FormDialog>
    </>
  )
}
