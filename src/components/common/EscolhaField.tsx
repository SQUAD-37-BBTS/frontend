import type { ReactNode } from "react"
import type { Opcao } from "@/components/common/SelectField"
import { Field, FieldDescription } from "@/components/ui/field"
import { RadioGroup, RadioItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

interface EscolhaFieldProps {
  id: string
  label: ReactNode
  /** Com `descricao`, as opções viram blocos, em duas colunas quando cabem. */
  options: (Opcao & { descricao?: string })[]
  value: string
  onChange: (value: string) => void
  required?: boolean
  disabled?: boolean
  descricao?: ReactNode
  /** Nome da opção que desfaz a escolha (ex.: "Todas"). Sem ela, o campo não volta a vazio. */
  opcaoVazia?: string
  className?: string
}

/** Escolha única entre poucas opções, todas à vista: um clique em vez de dois. */
export function EscolhaField({
  id,
  label,
  options,
  value,
  onChange,
  required,
  disabled,
  descricao,
  opcaoVazia,
  className,
}: EscolhaFieldProps) {
  const emLista = options.some((o) => o.descricao)
  return (
    <Field className={className}>
      <span id={`${id}-rotulo`} className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive">*</span>}
      </span>
      <RadioGroup
        id={id}
        aria-labelledby={`${id}-rotulo`}
        aria-describedby={descricao ? `${id}-descricao` : undefined}
        value={value}
        onValueChange={(v) => onChange(v as string)}
        disabled={disabled}
        className={cn(emLista && "grid sm:grid-cols-2")}
      >
        {opcaoVazia && <RadioItem value="">{opcaoVazia}</RadioItem>}
        {options.map((o) =>
          emLista ? (
            <RadioItem key={o.value} value={o.value} className="items-start gap-3 py-3 whitespace-normal">
              <span
                aria-hidden
                className="mt-[3px] size-4 shrink-0 rounded-full border-[1.5px] border-input bg-background transition-[border-width,border-color] duration-200 group-data-checked/radio:border-[5px] group-data-checked/radio:border-primary"
              />
              <span className="grid gap-0.5">
                <span className="font-medium">{o.label}</span>
                <span className="text-xs font-normal text-muted-foreground">{o.descricao}</span>
              </span>
            </RadioItem>
          ) : (
            <RadioItem key={o.value} value={o.value}>
              {o.label}
            </RadioItem>
          ),
        )}
      </RadioGroup>
      {descricao && <FieldDescription id={`${id}-descricao`}>{descricao}</FieldDescription>}
    </Field>
  )
}
