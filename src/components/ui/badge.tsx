import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/** Ponto colorido e texto: a cor nunca aparece sozinha. O anel vazio marca o que falta ou saiu de uso. */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-2 text-sm whitespace-nowrap before:size-2.5 before:shrink-0 before:rounded-full",
  {
    variants: {
      variant: {
        sucesso: "before:bg-tone-sucesso-ponto",
        atencao: "before:bg-tone-atencao-ponto",
        perigo: "before:bg-tone-perigo-ponto",
        info: "before:bg-azul",
        neutro: "before:bg-input",
        outline: "before:border-[1.5px] before:border-input",
      },
    },
    defaultVariants: {
      variant: "neutro",
    },
  }
)

function Badge({
  className,
  variant,
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
