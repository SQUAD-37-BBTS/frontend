import type { ComponentProps, ReactNode } from "react"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface Comum {
  id: string
  label: string
  value: string
  onChange: (valor: string) => void
  descricao?: string
}

function Campo({
  id,
  label,
  required,
  descricao,
  children,
}: Pick<Comum, "id" | "label" | "descricao"> & { required?: boolean; children: ReactNode }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <span className="text-destructive">*</span>}
      </FieldLabel>
      {children}
      {descricao && <FieldDescription className="text-xs">{descricao}</FieldDescription>}
    </Field>
  )
}

/** Campo de texto de uma linha, com rótulo. */
export function TextoField({
  id,
  label,
  value,
  onChange,
  descricao,
  ...props
}: Comum & Omit<ComponentProps<"input">, keyof Comum>) {
  return (
    <Campo id={id} label={label} descricao={descricao} required={props.required}>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </Campo>
  )
}

/** Campo de texto longo, com rótulo. */
export function AreaTextoField({
  id,
  label,
  value,
  onChange,
  descricao,
  ...props
}: Comum & Omit<ComponentProps<"textarea">, keyof Comum>) {
  return (
    <Campo id={id} label={label} descricao={descricao} required={props.required}>
      <Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </Campo>
  )
}
