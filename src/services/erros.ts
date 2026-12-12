import { isAxiosError } from "axios"

/**
 * Mensagem amigável para falhas da API (nunca expõe detalhes internos).
 * `porStatus` troca a mensagem quando a tela conhece melhor o motivo.
 */
export function mensagemDeErroApi(
  erro: unknown,
  acao = "concluir a operação",
  porStatus: Record<number, string> = {},
) {
  if (!isAxiosError(erro) || !erro.response) {
    return "Não foi possível conectar ao servidor. Tente novamente."
  }
  const { status, data } = erro.response
  if (porStatus[status]) return porStatus[status]
  // 403, 409 e 422 trazem regras de negócio em português (ex.: "Requer o papel Owner").
  const msg = (data as { message?: unknown } | undefined)?.message
  if ([403, 409, 422].includes(status) && typeof msg === "string") return msg
  switch (status) {
    case 400:
      return "Dados inválidos. Revise os campos e tente novamente."
    case 403:
      return "Você não tem permissão para esta ação."
    case 404:
      return "Registro não encontrado."
    case 409:
      return "Conflito: o registro já existe ou a operação não é permitida no estado atual."
    case 429:
      return "Muitas requisições. Aguarde um instante e tente novamente."
    case 503:
    case 504:
      return "Serviço temporariamente indisponível. Tente novamente em instantes."
    default:
      return `Não foi possível ${acao}.`
  }
}
