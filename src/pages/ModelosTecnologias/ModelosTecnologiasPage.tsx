import { useSearchParams } from "react-router"
import { PageHeader } from "@/components/common/PageHeader"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { ModelosPainel } from "./ModelosPainel"
import { TecnologiasPainel } from "./TecnologiasPainel"

/** Catálogos de apoio, mantidos por Admins (rotas /catalogo da API). */
export default function ModelosTecnologiasPage() {
  const [params, setParams] = useSearchParams()
  const aba = params.get("aba") === "tecnologias" ? "tecnologias" : "modelos"

  return (
    <>
      <PageHeader
        title="Modelos e tecnologias"
        description="Catálogos de apoio. Os modelos são as opções do questionário de avaliação dos ativos."
      />
      <Tabs
        value={aba}
        // Busca e página são de cada lista: trocar de aba começa do zero.
        onValueChange={(v) => setParams(v === "modelos" ? {} : { aba: v }, { replace: true })}
      >
        <TabsList aria-label="Catálogos">
          <TabsTab value="modelos">Modelos fundacionais</TabsTab>
          <TabsTab value="tecnologias">Tecnologias</TabsTab>
        </TabsList>
        <TabsPanel value="modelos" className="grid gap-4">
          <ModelosPainel />
        </TabsPanel>
        <TabsPanel value="tecnologias" className="grid gap-4">
          <TecnologiasPainel />
        </TabsPanel>
      </Tabs>
    </>
  )
}
