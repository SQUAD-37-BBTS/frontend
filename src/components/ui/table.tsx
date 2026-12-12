import * as React from "react"
import { cn } from "cn"

/**
 * Texto e linhas alinham com a margem da página; só o realce passa 12 px para
 * fora de cada lado. Se não couber, a tabela rola sozinha.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="relative -mx-3 overflow-x-auto">
      <table
        data-slot="table"
        className={cn("w-full border-separate border-spacing-0 text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn(className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn(className)} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("group/linha", className)}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "linha-de-tabela h-10 px-3 text-left align-middle text-xs font-normal whitespace-nowrap text-muted-foreground [--cor-da-linha:var(--input)]",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "linha-de-tabela h-16 px-3 py-2.5 align-middle transition-colors group-hover/linha:bg-accent group-has-aria-expanded/linha:bg-accent first:rounded-l-lg last:rounded-r-lg",
        className
      )}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableHead, TableRow, TableCell }
