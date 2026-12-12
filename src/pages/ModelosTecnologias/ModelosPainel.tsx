import { useState } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { BuscaField } from "@/components/common/BuscaField"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { DataTable, type Column } from "@/components/common/DataTable"
import { EscolhaField } from "@/components/common/EscolhaField"
import { FormDialog, FormularioModal } from "@/components/common/FormDialog"
import { MenuDeAcoes } from "@/components/common/MenuDeAcoes"
import { Pessoa } from "@/components/common/Pessoa"
import { AreaTextoField, TextoField } from "@/components/common/TextoField"
import { Badge } from "@/components/ui/badge"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useFormulario } from "@/hooks/use-formulario"
import { useListaPaginada } from "@/hooks/use-lista-paginada"
import { useUltimo } from "@/hooks/use-ultimo"
import {
  formatarDia,
  opcoesSituacaoModelo,
  situacaoModeloLabel,
  situacaoModeloVariant,
} from "@/lib/ativos"
import { avisar } from "@/lib/avisos"
import { criarModelo, editarModelo, listarModelos, removerModelo } from "@/services/adminService"
import { fontePessoasAtivas, nomeDoModelo } from "@/services/opcoes"
import type { ModeloFundacional, SituacaoModelo } from "@/types"

const FILTROS = ["situacao"] as const

/** As datas da API são meia-noite UTC: compara com o dia de hoje no mesmo formato. */
const revisaoVencida = (m: ModeloFundacional) => {
  if (!m.proxima_revisao || m.situacao === "Descontinuado") return false
  const hoje = new Date()
  return (
    new Date(m.proxima_revisao).getTime() <
    Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  )
}

const columns: Column<ModeloFundacional>[] = [
  {
    id: "modelo",
    header: "Modelo",
    cell: (m) => <span className="font-medium">{nomeDoModelo(m)}</span>,
  },
  {
    id: "situacao",
    header: "Situação",
    cell: (m) => (
      <Badge variant={situacaoModeloVariant[m.situacao]}>{situacaoModeloLabel[m.situacao]}</Badge>
    ),
  },
  { id: "responsavel", header: "Responsável", cell: (m) => <Pessoa nome={m.pessoa.nome} /> },
  {
    id: "revisao",
    header: "Próxima revisão",
    cell: (m) => (
      <span className="grid gap-0.5 tabular-nums">
        {formatarDia(m.proxima_revisao)}
        {revisaoVencida(m) && (
          <Badge variant="atencao" className="text-xs">
            Vencida
          </Badge>
        )}
      </span>
    ),
  },
  {
    id: "restricoes",
    header: "Restrições de uso",
    cell: (m) => (
      <span className="line-clamp-2 max-w-80 whitespace-normal">{m.restricoes_uso ?? "—"}</span>
    ),
    ocultarNoCelular: true,
  },
]

/** "2026-01-31T00:00:00.000Z" vira "2026-01-31", o formato do campo de data. */
const paraDia = (iso: string | null | undefined) => iso?.slice(0, 10) ?? ""

function ModeloForm({ modelo, onSalvo }: { modelo: ModeloFundacional | null; onSalvo: () => void }) {
  const form = useFormulario({
    fornecedor: modelo?.fornecedor ?? "",
    modelo: modelo?.modelo ?? "",
    versao_variante: modelo?.versao_variante ?? "",
    situacao: modelo?.situacao ?? ("Em_Avaliacao" as SituacaoModelo),
    restricoes_uso: modelo?.restricoes_uso ?? "",
    responsavel_id: modelo?.responsavel_id ?? "",
    inicio_vigencia: paraDia(modelo?.inicio_vigencia),
    proxima_revisao: paraDia(modelo?.proxima_revisao),
  })
  const { valores, set } = form
  const completo = valores.fornecedor.trim() && valores.modelo.trim() && valores.responsavel_id

  const salvar = () =>
    void form.enviar(
      async () => {
        const dados = {
          fornecedor: valores.fornecedor.trim(),
          modelo: valores.modelo.trim(),
          versao_variante: valores.versao_variante.trim() || null,
          situacao: valores.situacao,
          restricoes_uso: valores.restricoes_uso.trim() || null,
          responsavel_id: valores.responsavel_id,
          inicio_vigencia: valores.inicio_vigencia || null,
          proxima_revisao: valores.proxima_revisao || null,
        }
        if (modelo) await editarModelo(modelo.id, dados)
        else await criarModelo(dados)
        avisar(modelo ? "Alterações salvas." : "Modelo cadastrado.")
        onSalvo()
      },
      "salvar o modelo",
      { 409: "Este modelo já está cadastrado com a mesma versão." },
    )

  return (
    <FormularioModal
      titulo={modelo ? "Editar modelo" : "Novo modelo"}
      descricao="Modelo fundacional que os ativos podem declarar no questionário."
      onEnviar={salvar}
      onCancelar={form.cancelar}
      enviando={form.enviando}
      erro={form.erro}
      rotuloEnviar={modelo ? "Salvar alterações" : "Cadastrar modelo"}
      bloqueado={!completo || !form.alterado}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextoField
          id="fornecedor"
          label="Fornecedor"
          required
          maxLength={100}
          placeholder="Ex.: Google"
          value={valores.fornecedor}
          onChange={set("fornecedor")}
        />
        <TextoField
          id="modelo"
          label="Modelo"
          required
          maxLength={150}
          placeholder="Ex.: Gemini"
          value={valores.modelo}
          onChange={set("modelo")}
        />
      </div>
      <TextoField
        id="versao_variante"
        label="Versão ou variante"
        maxLength={100}
        placeholder="Ex.: 2.5 Flash"
        value={valores.versao_variante}
        onChange={set("versao_variante")}
      />
      <EscolhaField
        id="situacao"
        label="Situação"
        required
        options={opcoesSituacaoModelo}
        value={valores.situacao}
        onChange={(v) => set("situacao")(v as SituacaoModelo)}
      />
      <BuscaField
        id="responsavel_id"
        label="Responsável"
        required
        fonte={fontePessoasAtivas}
        value={valores.responsavel_id}
        onChange={set("responsavel_id")}
        placeholder="Digite o nome ou o e-mail"
      />
      <AreaTextoField
        id="restricoes_uso"
        label="Restrições de uso"
        rows={2}
        placeholder="Aparecem para quem escolhe este modelo no questionário"
        value={valores.restricoes_uso}
        onChange={set("restricoes_uso")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextoField
          id="inicio_vigencia"
          label="Início da vigência"
          type="date"
          value={valores.inicio_vigencia}
          onChange={set("inicio_vigencia")}
        />
        <TextoField
          id="proxima_revisao"
          label="Próxima revisão"
          type="date"
          min={valores.inicio_vigencia || undefined}
          value={valores.proxima_revisao}
          onChange={set("proxima_revisao")}
        />
      </div>
    </FormularioModal>
  )
}

export interface PainelProps {
  /** O botão de cadastro fica no topo da página. */
  cadastrando: boolean
  onCadastrandoChange: (aberto: boolean) => void
}

export function ModelosPainel({ cadastrando, onCadastrandoChange }: PainelProps) {
  const lista = useListaPaginada(listarModelos, "carregar os modelos", { filtros: FILTROS })
  const [editando, setEditando] = useState<ModeloFundacional | null>(null)
  const [removendo, setRemovendo] = useState<ModeloFundacional | null>(null)
  const noFormulario = useUltimo(cadastrando ? "novo" : editando)
  const aRemover = useUltimo(removendo)
  const fechar = () => {
    onCadastrandoChange(false)
    setEditando(null)
  }

  return (
    <>
      <DataTable
        lista={lista}
        columns={columns}
        getRowId={(m) => m.id}
        searchPlaceholder="Pesquisar por fornecedor ou modelo"
        filtros={
          <EscolhaField
            id="filtro-situacao"
            label="Situação"
            options={opcoesSituacaoModelo}
            value={lista.filtros.situacao ?? ""}
            onChange={(v) => lista.setFiltros({ situacao: v })}
            opcaoVazia="Todas"
            className="sm:flex-row sm:items-center sm:gap-4"
          />
        }
        acoes={(m) => (
          <MenuDeAcoes rotulo={`Ações de ${nomeDoModelo(m)}`}>
            <DropdownMenuItem onClick={() => setEditando(m)}>
              <Pencil /> Editar
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => setRemovendo(m)}>
              <Trash2 /> Remover
            </DropdownMenuItem>
          </MenuDeAcoes>
        )}
        emptyTitle={lista.filtrando ? "Nenhum modelo encontrado" : "Nenhum modelo cadastrado"}
        emptyDescription={
          lista.filtrando
            ? "Ajuste a busca ou o filtro."
            : "Cadastre os modelos para que os ativos possam declará-los no questionário."
        }
      />

      <FormDialog
        aberto={cadastrando || editando !== null}
        onAbertoChange={(aberto) => !aberto && fechar()}
        className="sm:max-w-2xl"
      >
        <ModeloForm
          modelo={noFormulario === "novo" ? null : noFormulario}
          onSalvo={() => {
            fechar()
            lista.recarregar()
          }}
        />
      </FormDialog>
      <ConfirmarDialog
        aberto={removendo !== null}
        onFechar={() => setRemovendo(null)}
        titulo="Remover este modelo?"
        descricao={
          aRemover &&
          `${nomeDoModelo(aRemover)} deixará de ser opção no questionário. Os ativos que já o declararam mantêm a resposta. Se ele só saiu de uso, prefira mudar a situação para Descontinuado.`
        }
        rotuloConfirmar="Remover"
        destrutivo
        onConfirmar={async () => {
          if (!removendo) return
          await removerModelo(removendo.id)
          avisar("Modelo removido.")
          lista.recarregar()
        }}
      />
    </>
  )
}
