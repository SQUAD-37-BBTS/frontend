import { useState } from "react"
import { Plus } from "lucide-react"
import { useSearchParams } from "react-router"
import { Conteudo, PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { ModelosPainel } from "./ModelosPainel"
import { TecnologiasPainel } from "./TecnologiasPainel"

/** Catálogos de apoio, mantidos por Admins (rotas /catalogo da API). */
export default function ModelosTecnologiasPage() {
  const [params, setParams] = useSearchParams()
  const aba = params.get("aba") === "tecnologias" ? "tecnologias" : "modelos"
  const [cadastrando, setCadastrando] = useState(false)

  return (
    <Conteudo>
      <PageHeader
        title="Modelos e tecnologias"
        description="Catálogos de apoio. Os modelos são as opções do questionário de avaliação dos ativos."
        actions={
          <Button onClick={() => setCadastrando(true)}>
            <Plus /> {aba === "modelos" ? "Novo modelo" : "Nova tecnologia"}
          </Button>
        }
      />
      <Tabs
        value={aba}
        // Busca e página são de cada lista: trocar de aba começa do zero.
        onValueChange={(v) =>
          setParams(v === "modelos" ? {} : { aba: v }, { replace: true, preventScrollReset: true })
        }
      >
        <TabsList aria-label="Catálogos">
          <TabsTab value="modelos">Modelos fundacionais</TabsTab>
          <TabsTab value="tecnologias">Tecnologias</TabsTab>
        </TabsList>
        <TabsPanel value="modelos">
          <ModelosPainel cadastrando={cadastrando} onCadastrandoChange={setCadastrando} />
        </TabsPanel>
        <TabsPanel value="tecnologias">
          <TecnologiasPainel cadastrando={cadastrando} onCadastrandoChange={setCadastrando} />
        </TabsPanel>
      </Tabs>
    </Conteudo>
  )
}
