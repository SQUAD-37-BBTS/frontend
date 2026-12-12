import { Toast } from "@base-ui/react/toast"

/** Fila única de avisos temporários, exibida por `<Avisos />`. */
export const gerenciadorDeAvisos = Toast.createToastManager()

/** Confirma que uma ação deu certo. Erros ficam junto do formulário, não aqui. */
export const avisar = (titulo: string) =>
  gerenciadorDeAvisos.add({ title: titulo, type: "sucesso" })

/** Resultado parcial que a pessoa precisa ler: fica mais tempo na tela. */
export const alertar = (titulo: string, descricao?: string) =>
  gerenciadorDeAvisos.add({
    title: titulo,
    description: descricao,
    type: "atencao",
    priority: "high",
    timeout: 12_000,
  })
