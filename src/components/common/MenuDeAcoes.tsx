import { MoreVertical } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/** Menu "⋮" de uma linha. Os filhos são `DropdownMenuItem`. */
export function MenuDeAcoes({
  rotulo,
  variant = "ghost",
  children,
}: {
  rotulo: string
  variant?: "ghost" | "outline"
  children: ReactNode
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant={variant} size="icon" aria-label={rotulo} />}>
        <MoreVertical />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-44">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
