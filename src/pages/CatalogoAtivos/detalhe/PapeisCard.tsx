import { useState } from "react"
import { Plus, X } from "lucide-react"
import { BuscaField } from "@/components/common/BuscaField"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { SelectField } from "@/components/common/SelectField"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useAuth } from "@/contexts/AuthContext"
import { useFormulario } from "@/hooks/use-formulario"
import { opcoesPapel, papelDescricao, papelLabel } from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { adicionarPapel, removerPapel } from "@/services/ativosService"
import { fontePessoasAtivas } from "@/services/opcoes"
import type { AtivoDetalhe, PapelDoAtivo, TipoPapel } from "@/types"

interface Props {
  ativo: AtivoDetalhe
  podeEditar: boolean
  onChange: () => void
}

export function PapeisCard({ ativo, podeEditar, onChange }: Props) {
  const { usuario } = useAuth()
  const [adicionando, setAdicionando] = useState(false)
  const [removendo, setRemovendo] = useState<PapelDoAtivo | null>(null)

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
    <Card>
      <CardHeader>
        <CardTitle>Papéis e responsáveis</CardTitle>
        <CardDescription>Quem responde por este ativo.</CardDescription>
        {podeEditar && (
          <CardAction>
            <Button variant="outline" onClick={() => setAdicionando(true)}>
              <Plus /> Adicionar papel
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-4">
        {ativo.pendencias.includes("sem_owner") && (
          <p className="rounded-lg bg-tone-perigo-fundo p-3 text-sm text-tone-perigo">
            Este ativo não tem um Owner ativo. Atribua um para que alguém responda por ele.
          </p>
        )}

        {ativo.papel_ativo.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum papel atribuído.</p>
        ) : (
          <ul className="divide-y">
            {ativo.papel_ativo.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.pessoa.nome}</p>
                  <p className="truncate text-xs text-muted-foreground">{p.pessoa.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {p.pessoa.ativo === false && <Badge variant="atencao">Desativada</Badge>}
                  <Badge
                    variant={p.tipo_papel === "Owner" ? "info" : "neutro"}
                    title={papelDescricao[p.tipo_papel]}
                  >
                    {papelLabel[p.tipo_papel]}
                  </Badge>
                  {podeEditar && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remover ${papelLabel[p.tipo_papel]} ${p.pessoa.nome}`}
                      onClick={() => setRemovendo(p)}
                    >
                      <X />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {!podeEditar && ativo.situacao !== "Descontinuado" && (
          <p className="text-xs text-muted-foreground">
            Apenas o Owner do ativo (ou um Admin) altera os papéis.
          </p>
        )}
      </CardContent>

      <FormDialog aberto={adicionando} onAbertoChange={setAdicionando}>
        <AdicionarPapelForm
          ativo={ativo}
          onSalvo={() => {
            setAdicionando(false)
            onChange()
          }}
        />
      </FormDialog>
      <ConfirmarDialog
        aberto={removendo !== null}
        onFechar={() => setRemovendo(null)}
        titulo="Remover este papel?"
        descricao={
          removendo &&
          `${removendo.pessoa.nome} deixará de ser ${papelLabel[removendo.tipo_papel]} deste ativo. ${consequencia(removendo) ?? ""}`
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
    </Card>
  )
}

function AdicionarPapelForm({ ativo, onSalvo }: { ativo: AtivoDetalhe; onSalvo: () => void }) {
  const form = useFormulario({ pessoa_id: "", tipo_papel: "" })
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
      <SelectField
        id="papel-tipo"
        label="Papel"
        required
        options={opcoesPapel}
        value={valores.tipo_papel}
        onChange={set("tipo_papel")}
        descricao={papelDescricao[valores.tipo_papel as TipoPapel]}
      />
    </FormularioModal>
  )
}
