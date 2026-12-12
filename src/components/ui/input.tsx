import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

/** Aparência comum a todos os campos. No celular, 17 px: abaixo de 16 o iOS amplia a página. */
export const campoBase =
  "w-full min-w-0 rounded-lg border border-input bg-background px-3.5 text-left text-base text-foreground outline-hidden transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-muted-foreground hover:border-foreground/60 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-destructive md:text-sm"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        campoBase,
        "h-11 md:h-10 [&::-webkit-search-cancel-button]:appearance-none",
        className
      )}
      {...props}
    />
  )
}

export { Input }
