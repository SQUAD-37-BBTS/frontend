import { useState } from "react"
import { Plus, X } from "lucide-react"
import { BuscaField } from "@/components/common/BuscaField"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { EscolhaField } from "@/components/common/EscolhaField"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { Pessoa } from "@/components/common/Pessoa"
import { Secao } from "@/components/common/Secao"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useFormulario } from "@/hooks/use-formulario"
import { useUltimo } from "@/hooks/use-ultimo"
import { opcoesPapel, papelDescricao, papelLabel } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { adicionarPapel, removerPapel } from "@/services/ativosService"
import { fontePessoasAtivas } from "@/services/opcoes"
import type { AtivoDetalhe, PapelDoAtivo, TipoPapel } from "@/types"

interface Props {
  ativo: AtivoDetalhe
  podeEditar: boolean
  onChange: () => void
  /** A página também abre este diálogo, pelo próximo passo do ativo. */
  adicionando: boolean
  onAdicionandoChange: (aberto: boolean) => void
}

export function PapeisCard({
  ativo,
  podeEditar,
  onChange,
  adicionando,
  onAdicionandoChange,
}: Props) {
  const { usuario } = useAuth()
  const [removendo, setRemovendo] = useState<PapelDoAtivo | null>(null)
  const aRemover = useUltimo(removendo)
  const semOwner = ativo.pendencias.includes("sem_owner")

  /** O que muda para o ativo e para quem está removendo. */
  const consequencia = (papel: PapelDoAtivo) => {
    if (papel.tipo_papel !== "Owner") return null
    const restaOwner = ativo.papel_ativo.some(
      (p) => p.id !== papel.id && p.tipo_papel === "Owner" && p.pessoa.ativo !== false,
    )
    const perdeAcesso = papel.pessoa_id === usuario?.id && usuario.papel_sistema !== "Admin"
    return [
      !restaOwner && "O ativo ficará sem Owner e entrará na lista de pendências.",
      perdeAcesso && "Você deixará de gerenciar os papéis e as decisões deste ativo.",
    ]
      .filter(Boolean)
      .join(" ")
  }

  return (
    <Secao
      titulo="Papéis e responsáveis"
      acoes={
        podeEditar && (
          <Button variant="outline" onClick={() => onAdicionandoChange(true)}>
            <Plus /> Adicionar papel
          </Button>
        )
      }
    >
      {semOwner && (
        <p className="mb-6 rounded-lg bg-tone-perigo-fundo px-4 py-3 text-tone-perigo">
          Este ativo não tem um Owner ativo. Atribua um para que alguém responda por ele.
        </p>
      )}

      <ul className="-mt-4 divide-y">
        {opcoesPapel.map(({ value: papel, label }) => {
          const pessoas = ativo.papel_ativo.filter((p) => p.tipo_papel === papel)
          return (
            <li
              key={papel}
              className="grid gap-x-10 gap-y-3 py-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
            >
              <div className="grid content-start gap-0.5">
                <h3 className="titulo-item">{label}</h3>
                <p className="max-w-72 text-xs text-pretty text-muted-foreground">
                  {papelDescricao[papel]}
                </p>
              </div>
              {pessoas.length === 0 ? (
                <p className="text-muted-foreground">Ninguém</p>
              ) : (
                <ul className="grid gap-3">
                  {pessoas.map((p) => (
                    <li key={p.id} className="surgir flex min-h-10 items-center gap-3">
                      <Pessoa nome={p.pessoa.nome} detalhe={p.pessoa.email} className="flex-1" />
                      {p.pessoa.ativo === false && <Badge variant="atencao">Desativada</Badge>}
                      {podeEditar && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="-mr-2"
                          aria-label={`Remover ${label} ${p.pessoa.nome}`}
                          onClick={() => setRemovendo(p)}
                        >
                          <X />
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>

      {!podeEditar && ativo.situacao !== "Descontinuado" && (
        <p className="border-t pt-4 text-xs text-muted-foreground">
          Apenas o Owner do ativo (ou um Admin) altera os papéis.
        </p>
      )}

      <FormDialog aberto={adicionando} onAbertoChange={onAdicionandoChange}>
        <AdicionarPapelForm
          ativo={ativo}
          papelInicial={semOwner ? "Owner" : ""}
          onSalvo={() => {
            onAdicionandoChange(false)
            onChange()
          }}
        />
      </FormDialog>
      <ConfirmarDialog
        aberto={removendo !== null}
        onFechar={() => setRemovendo(null)}
        titulo="Remover este papel?"
        descricao={
          aRemover &&
          `${aRemover.pessoa.nome} deixará de ser ${papelLabel[aRemover.tipo_papel]} deste ativo. ${consequencia(aRemover) ?? ""}`
        }
        rotuloConfirmar="Remover"
        destrutivo
        onConfirmar={async () => {
          if (!removendo) return
          await removerPapel(ativo.id, removendo.id)
          avisar("Papel removido.")
          onChange()
        }}
      />
    </Secao>
  )
}

const opcoesComDescricao = opcoesPapel.map((o) => ({ ...o, descricao: papelDescricao[o.value] }))

interface AdicionarPapelFormProps {
  ativo: AtivoDetalhe
  /** Sem Owner, é ele que falta. */
  papelInicial: TipoPapel | ""
  onSalvo: () => void
}

function AdicionarPapelForm({ ativo, papelInicial, onSalvo }: AdicionarPapelFormProps) {
  const form = useFormulario({ pessoa_id: "", tipo_papel: papelInicial as string })
  const { valores, set } = form

  const salvar = () =>
    void form.enviar(
      async () => {
        await adicionarPapel(ativo.id, valores.pessoa_id, valores.tipo_papel as TipoPapel)
        avisar("Papel adicionado.")
        onSalvo()
      },
      "atribuir o papel",
      {
        409: "Não foi possível atribuir: esta pessoa já exerce este papel no ativo.",
      },
    )

  return (
    <FormularioModal
      titulo="Adicionar papel"
      descricao="A mesma pessoa pode exercer mais de um papel."
      onEnviar={salvar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar="Adicionar"
      bloqueado={!valores.pessoa_id || !valores.tipo_papel}
    >
      <BuscaField
        id="papel-pessoa"
        label="Pessoa"
        required
        fonte={fontePessoasAtivas}
        value={valores.pessoa_id}
        onChange={set("pessoa_id")}
        placeholder="Digite o nome ou o e-mail"
      />
      <EscolhaField
        id="papel-tipo"
        label="Papel"
        required
        options={opcoesComDescricao}
        value={valores.tipo_papel}
        onChange={set("tipo_papel")}
      />
    </FormularioModal>
  )
}
