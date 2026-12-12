import * as React from "react"
import { cn } from "cn"

import { campoBase } from "@/components/ui/input"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(campoBase, "field-sizing-content min-h-20 py-2.5", className)}
      {...props}
    />
  )
}

export { Textarea }
