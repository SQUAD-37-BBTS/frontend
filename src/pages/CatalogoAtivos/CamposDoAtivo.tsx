import { BuscaField } from "@/components/common/BuscaField"
import { EscolhaField } from "@/components/common/EscolhaField"
import { AreaTextoField, TextoField } from "@/components/common/TextoField"
import { opcoesCriticidade, tiposComponente } from "@/lib/ativos"
import { fonteDominios } from "@/services/opcoes"
import type { ValoresAtivo } from "./cadastro"

interface Props {
  valores: ValoresAtivo
  set: (campo: keyof ValoresAtivo) => (valor: string) => void
}

const simNao = [
  { value: "Nao", label: "Não" },
  { value: "Sim", label: "Sim" },
]

export function CamposIdentificacao({ valores, set }: Props) {
  // A API aceita outros tipos: o valor já gravado não pode sumir da lista.
  const tipos =
    valores.tipo_componente && !tiposComponente.includes(valores.tipo_componente)
      ? [...tiposComponente, valores.tipo_componente]
      : tiposComponente

  return (
    <>
      <TextoField
        id="nome"
        label="Nome"
        required
        maxLength={200}
        placeholder="Nome do ativo"
        value={valores.nome}
        onChange={set("nome")}
      />
      <EscolhaField
        id="tipo_componente"
        label="Tipo de componente"
        required
        options={tipos.map((t) => ({ value: t, label: t }))}
        value={valores.tipo_componente}
        onChange={set("tipo_componente")}
      />
      <BuscaField
        id="dominio_id"
        label="Domínio"
        required
        fonte={fonteDominios}
        value={valores.dominio_id}
        onChange={set("dominio_id")}
        placeholder="Área de negócio responsável"
        mensagemVazia="Nenhum domínio encontrado. Novos domínios são criados por um Admin."
      />
      <AreaTextoField
        id="descricao"
        label="O que é este componente?"
        rows={3}
        placeholder="Descreva brevemente o componente..."
        descricao="Com pelo menos 30 caracteres, a IA consegue sugerir respostas para o questionário."
        value={valores.descricao}
        onChange={set("descricao")}
      />
    </>
  )
}

export function CamposClassificacao({ valores, set }: Props) {
  return (
    <>
      <AreaTextoField
        id="objetivo"
        label="Objetivo"
        rows={2}
        placeholder="Para que o ativo existe e quem usa o resultado"
        value={valores.objetivo}
        onChange={set("objetivo")}
      />
      <EscolhaField
        id="criticidade"
        label="Criticidade"
        options={opcoesCriticidade}
        value={valores.criticidade}
        onChange={set("criticidade")}
        opcaoVazia="Não classificada"
      />
      <EscolhaField
        id="usa_cloud"
        label="Usa cloud?"
        options={simNao}
        value={valores.usa_cloud}
        onChange={set("usa_cloud")}
      />
    </>
  )
}
