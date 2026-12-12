import { useEffect, useState } from "react"
import { Combobox } from "@base-ui/react/combobox"
import { Check, ChevronDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { itemBase, popupBase } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { FonteDeOpcoes, OpcaoBusca } from "@/services/opcoes"

interface BuscaFieldProps<T> {
  id: string
  label: string
  /** Deve ser estável (definida fora do componente). */
  fonte: FonteDeOpcoes<T>
  /** Id do registro escolhido; vazio quando não há escolha. */
  value: string
  onChange: (value: string, opcao: OpcaoBusca<T> | null) => void
  required?: boolean
  placeholder?: string
  disabled?: boolean
  descricao?: string
  mensagemVazia?: string
}

/** Escolha de um registro com busca no servidor: não há limite de opções. */
export function BuscaField<T>({
  id,
  label,
  fonte,
  value,
  onChange,
  required,
  placeholder = "Digite para buscar",
  disabled,
  descricao,
  mensagemVazia = "Nenhum resultado.",
}: BuscaFieldProps<T>) {
  const [aberto, setAberto] = useState(false)
  const [termo, setTermo] = useState("")
  const [opcoes, setOpcoes] = useState<OpcaoBusca<T>[]>([])
  const [total, setTotal] = useState(0)
  const [situacao, setSituacao] = useState<"buscando" | "pronto" | "erro">("buscando")
  const [escolhida, setEscolhida] = useState<OpcaoBusca<T> | null>(null)

  useEffect(() => {
    if (!aberto) return
    const controller = new AbortController()
    setSituacao("buscando")
    const espera = setTimeout(
      () =>
        fonte
          .buscar(termo.trim(), controller.signal)
          .then((r) => {
            setOpcoes(r.dados)
            setTotal(r.total)
            setSituacao("pronto")
          })
          .catch(() => {
            if (!controller.signal.aborted) setSituacao("erro")
          }),
      termo ? 300 : 0,
    )
    return () => {
      clearTimeout(espera)
      controller.abort()
    }
  }, [aberto, fonte, termo])

  // Valor vindo de fora (endereço, edição): busca o nome para exibir.
  useEffect(() => {
    if (!value || escolhida?.value === value) return
    let atual = true
    fonte
      .obter(value)
      .then((o) => atual && setEscolhida(o))
      .catch(() => atual && setEscolhida({ value, label: "Registro não encontrado", dados: null as T }))
    return () => {
      atual = false
    }
  }, [value, escolhida, fonte])

  const selecionada = value && escolhida?.value === value ? escolhida : null
  const status =
    situacao === "buscando"
      ? "Buscando..."
      : situacao === "erro"
        ? "Não foi possível buscar. Tente novamente."
        : opcoes.length === 0
          ? mensagemVazia
          : total > opcoes.length
            ? `Mostrando ${opcoes.length} de ${total}. Digite para refinar.`
            : null

  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <span className="text-destructive">*</span>}
      </FieldLabel>
      <Combobox.Root
        items={opcoes}
        filter={null}
        value={selecionada}
        onValueChange={(opcao) => {
          setEscolhida(opcao)
          onChange(opcao?.value ?? "", opcao)
        }}
        itemToStringLabel={(o: OpcaoBusca<T>) => o.label}
        isItemEqualToValue={(a: OpcaoBusca<T>, b: OpcaoBusca<T>) => a.value === b.value}
        // O texto também muda ao escolher um item: só a digitação refaz a busca.
        onInputValueChange={(texto, { reason }) => setTermo(reason === "input-change" ? texto : "")}
        open={aberto}
        onOpenChange={setAberto}
        disabled={disabled}
      >
        <Combobox.InputGroup className="relative">
          <Combobox.Input id={id} placeholder={placeholder} render={<Input className="pr-20" />} />
          <div className="absolute inset-y-0 right-1 flex items-center">
            <Combobox.Clear
              render={<Button variant="ghost" size="icon-sm" aria-label={`Limpar ${label}`} />}
            >
              <X />
            </Combobox.Clear>
            <Combobox.Trigger
              render={<Button variant="ghost" size="icon-sm" aria-label={`Abrir opções de ${label}`} />}
            >
              <ChevronDown className="transition-transform duration-200 in-data-popup-open:rotate-180" />
            </Combobox.Trigger>
          </div>
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={6} className="isolate z-50 outline-none">
            <Combobox.Popup
              className={cn(
                popupBase,
                "max-h-[min(20rem,var(--available-height))] w-(--anchor-width) min-w-56",
              )}
            >
              <Combobox.Status className="px-4 pt-3 pb-2 text-xs text-muted-foreground empty:hidden">
                {status}
              </Combobox.Status>
              <Combobox.List className="p-1.5 empty:hidden">
                {(opcao: OpcaoBusca<T>) => (
                  <Combobox.Item
                    key={opcao.value}
                    value={opcao}
                    className={cn(itemBase, "data-selected:font-medium")}
                  >
                    <span className="min-w-0 flex-1 break-words">{opcao.label}</span>
                    <Combobox.ItemIndicator className="text-primary">
                      <Check />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      {descricao && <FieldDescription>{descricao}</FieldDescription>}
    </Field>
  )
}
