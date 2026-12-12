import { Toast } from "@base-ui/react/toast"
import { AlertTriangle, CheckCircle2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { gerenciadorDeAvisos } from "@/lib/avisos"

function Lista() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection={["up", "right"]}
      className="rounded-lg bg-popover text-popover-foreground shadow-lg ring-1 ring-foreground/10 transition-[opacity,translate] duration-200 data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-limited:hidden data-starting-style:-translate-y-2 data-starting-style:opacity-0"
    >
      <Toast.Content className="flex items-start gap-3 p-3">
        {toast.type === "atencao" ? (
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-tone-atencao" />
        ) : (
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-tone-sucesso" />
        )}
        <div className="grid min-w-0 flex-1 gap-0.5 py-0.5">
          <Toast.Title className="text-sm font-medium" />
          <Toast.Description className="text-sm text-muted-foreground" />
        </div>
        <Toast.Close
          render={<Button variant="ghost" size="icon-sm" aria-label="Dispensar aviso" />}
        >
          <X />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ))
}

/**
 * Área dos avisos temporários, um por vez e sobre o cabeçalho: no rodapé
 * cobriria os botões dos formulários e das últimas linhas das tabelas. Use `avisar()` e `alertar()` de `@/lib/avisos`.
 */
export function Avisos() {
  return (
    <Toast.Provider toastManager={gerenciadorDeAvisos} limit={1}>
      <Toast.Portal>
        <Toast.Viewport className="fixed top-1 right-4 left-4 z-60 mx-auto flex max-w-sm flex-col gap-2">
          <Lista />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
