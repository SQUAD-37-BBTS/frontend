import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent font-heading text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,scale] duration-150 select-none active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-forte",
        outline: "border-input bg-background hover:bg-accent aria-expanded:bg-accent",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent aria-expanded:bg-accent",
        ghost: "hover:bg-accent aria-expanded:bg-accent",
        destructive: "bg-destructive text-white hover:bg-tone-perigo",
        link: "text-primary underline decoration-current/35 underline-offset-4 hover:decoration-current",
      },
      size: {
        // No celular, 44 px: alvo de toque confortável.
        default: "h-11 gap-2 px-4 md:h-10",
        xs: "h-7 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 px-3 text-xs md:h-8",
        lg: "h-12 gap-2 px-6 text-base",
        icon: "size-11 md:size-10 [&_svg:not([class*='size-'])]:size-5",
        "icon-xs": "size-7 rounded-md",
        "icon-sm": "size-9 md:size-8",
        "icon-lg": "size-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    // "link" acompanha o texto em volta: sem altura nem margem próprias.
    compoundVariants: [{ variant: "link", className: "h-auto px-0 md:h-auto" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
