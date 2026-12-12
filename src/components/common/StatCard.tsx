import type { ReactNode } from "react"
import { Link } from "react-router"
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface StatCardProps {
  label: string
  /** Ausente enquanto carrega. */
  value?: number
  icon: ReactNode
  /** Lista filtrada com os itens contados. */
  to: string
}

export function StatCard({ label, value, icon, to }: StatCardProps) {
  return (
    <Card
      size="sm"
      className="relative transition-shadow focus-within:ring-3 focus-within:ring-ring/50 hover:ring-primary/40"
    >
      <CardHeader>
        <CardDescription>
          {/* O link cobre o cartão inteiro. */}
          <Link to={to} className="outline-none after:absolute after:inset-0">
            {label}
          </Link>
        </CardDescription>
        <CardAction>
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
            {icon}
          </span>
        </CardAction>
      </CardHeader>
      <CardContent>
        {value === undefined ? (
          <Skeleton className="h-9 w-12" />
        ) : (
          <p className="text-3xl font-semibold tracking-tight">{value}</p>
        )}
      </CardContent>
    </Card>
  )
}
