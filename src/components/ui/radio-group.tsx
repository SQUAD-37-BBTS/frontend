import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    />
  )
}

/** Opção inteira clicável. O conteúdo é o rótulo, lido pelo leitor de tela. */
function RadioItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-item"
      className={cn(
        "group/radio inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-input bg-background px-3.5 text-sm transition-[border-color,background-color,box-shadow,scale] duration-150 select-none hover:bg-accent active:scale-[0.98] md:min-h-10",
        "data-checked:border-primary data-checked:bg-accent data-checked:font-medium data-checked:ring-1 data-checked:ring-primary",
        "data-disabled:cursor-not-allowed data-disabled:border-border data-disabled:bg-muted data-disabled:text-muted-foreground data-disabled:active:scale-100",
        // Só leitura: a resposta escolhida continua legível.
        "data-disabled:data-checked:border-input data-disabled:data-checked:bg-secondary data-disabled:data-checked:text-foreground data-disabled:data-checked:ring-0",
        className
      )}
      {...props}
    />
  )
}

export { RadioGroup, RadioItem }
