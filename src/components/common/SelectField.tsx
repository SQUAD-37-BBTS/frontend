import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export interface Opcao {
  value: string
  label: string
}

interface SelectFieldProps {
  id: string
  label: string
  options: Opcao[]
  value: string
  onChange: (value: string) => void
  required?: boolean
  placeholder?: string
  disabled?: boolean
  descricao?: string
  /** Nome da opção que desfaz a escolha (ex.: "Não respondido"). Sem ela, o campo não volta a vazio. */
  opcaoVazia?: string
}

export function SelectField({
  id,
  label,
  options,
  value,
  onChange,
  required,
  opcaoVazia,
  placeholder = opcaoVazia ?? "Selecione",
  disabled,
  descricao,
}: SelectFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <span className="text-destructive">*</span>}
      </FieldLabel>
      <Select
        items={options}
        value={value || null}
        onValueChange={(v) => onChange(v ?? "")}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {opcaoVazia && value && (
            <>
              <SelectItem value={null} className="text-muted-foreground">
                {opcaoVazia}
              </SelectItem>
              <SelectSeparator />
            </>
          )}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {descricao && <FieldDescription className="text-xs">{descricao}</FieldDescription>}
    </Field>
  )
}
