import { Toast } from "@base-ui/react/toast"
import { AlertTriangle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { gerenciadorDeAvisos } from "@/lib/avisos"

function Lista() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection={["up", "right"]}
      className="rounded-xl bg-tinta text-white shadow-lg transition-[opacity,translate,scale] duration-300 data-ending-style:-translate-y-3 data-ending-style:opacity-0 data-ending-style:duration-150 data-limited:hidden data-starting-style:-translate-y-6 data-starting-style:scale-95 data-starting-style:opacity-0"
    >
      <Toast.Content className="flex items-start gap-3 py-2.5 pr-2 pl-4">
        <span aria-hidden className="flex h-9 items-center text-luz md:h-8">
          {toast.type === "atencao" ? (
            <AlertTriangle className="size-5" />
          ) : (
            <span className="acender size-3.5 rounded-full bg-current [animation-delay:0.12s]" />
          )}
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5 py-[7px] md:py-[5px]">
          <Toast.Title className="font-heading font-medium" />
          <Toast.Description />
        </div>
        <Toast.Close
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Dispensar aviso"
              className="hover:bg-white/15 focus-visible:outline-luz"
            />
          }
        >
          <X />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ))
}

/**
 * Área dos avisos temporários, um por vez e sobre o cabeçalho: no rodapé
 * cobriria os botões dos formulários e das últimas linhas das tabelas. Use
 * `avisar()` e `alertar()` de `@/lib/avisos`.
 */
export function Avisos() {
  return (
    <Toast.Provider toastManager={gerenciadorDeAvisos} limit={1}>
      <Toast.Portal>
        <Toast.Viewport className="fixed top-2 right-4 left-4 z-60 mx-auto flex max-w-sm flex-col gap-2">
          <Lista />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}
