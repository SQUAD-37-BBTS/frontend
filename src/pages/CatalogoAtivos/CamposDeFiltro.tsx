import { BuscaField } from "@/components/common/BuscaField"
import { EscolhaField } from "@/components/common/EscolhaField"
import { opcoesCriticidade, opcoesPapel, opcoesSituacao, trilhas } from "@/lib/ativos"
import type { FiltrosDoEndereco } from "@/lib/catalogo"
import { fonteDominios, fontePessoas } from "@/services/opcoes"

const opcoesCloud = [
  { value: "true", label: "Usa cloud" },
  { value: "false", label: "Não usa cloud" },
]

const opcoesTrilha = trilhas.map((t) => ({ value: t, label: t }))

interface Props {
  filtros: FiltrosDoEndereco
  setFiltros: (mudancas: FiltrosDoEndereco) => void
}

/** Todos os filtros que GET /ativos aceita. Cada escolha vale na hora. */
export function CamposDeFiltro({ filtros, setFiltros }: Props) {
  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-2">
      <div className="grid content-start gap-6">
        <EscolhaField
          id="filtro-situacao"
          label="Situação"
          options={opcoesSituacao}
          value={filtros.situacao ?? ""}
          onChange={(v) => setFiltros({ situacao: v })}
          opcaoVazia="Todas"
        />
        <EscolhaField
          id="filtro-criticidade"
          label="Criticidade"
          options={opcoesCriticidade}
          value={filtros.criticidade ?? ""}
          onChange={(v) => setFiltros({ criticidade: v })}
          opcaoVazia="Todas"
        />
        <EscolhaField
          id="filtro-trilha"
          label="Trilha de governança"
          options={opcoesTrilha}
          value={filtros.trilha ?? ""}
          onChange={(v) => setFiltros({ trilha: v })}
          opcaoVazia="Todas"
        />
        <EscolhaField
          id="filtro-cloud"
          label="Cloud"
          options={opcoesCloud}
          value={filtros.usa_cloud ?? ""}
          onChange={(v) => setFiltros({ usa_cloud: v })}
          opcaoVazia="Todos"
        />
      </div>
      <div className="grid content-start gap-6">
        <BuscaField
          id="filtro-dominio"
          label="Domínio"
          fonte={fonteDominios}
          value={filtros.dominio_id ?? ""}
          onChange={(v) => setFiltros({ dominio_id: v })}
          placeholder="Todos"
        />
        <BuscaField
          id="filtro-pessoa"
          label="Pessoa"
          fonte={fontePessoas}
          value={filtros.pessoa_id ?? ""}
          // A API só aplica o papel junto de uma pessoa.
          onChange={(v) => setFiltros({ pessoa_id: v, ...(!v && { tipo_papel: undefined }) })}
          placeholder="Qualquer pessoa"
        />
        <EscolhaField
          id="filtro-papel"
          label="Papel da pessoa"
          options={opcoesPapel}
          value={filtros.tipo_papel ?? ""}
          onChange={(v) => setFiltros({ tipo_papel: v })}
          opcaoVazia="Qualquer papel"
          disabled={!filtros.pessoa_id}
          descricao={filtros.pessoa_id ? undefined : "Escolha uma pessoa antes."}
        />
      </div>
    </div>
  )
}
