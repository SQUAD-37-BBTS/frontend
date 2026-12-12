import axios, { isAxiosError, type InternalAxiosRequestConfig } from "axios"
import { authStorage, SESSAO_EXPIRADA, type Tokens } from "./authStorage"
import { endpoints } from "./endpoints"

const baseURL = import.meta.env.VITE_API_URL
// Em redes lentas até o banco, o backend pode precisar de mais que 10 s.
const timeout = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 10000)

export const api = axios.create({
  baseURL,
  timeout,
  headers: { "Content-Type": "application/json" },
})

type Retentavel = InternalAxiosRequestConfig & { _retry?: boolean }

// Nestas rotas, 401 é a própria resposta (senha errada, refresh recusado).
// `/auth/me` e `/auth/senha` exigem token e renovam como qualquer outra.
const SEM_RENOVACAO = [endpoints.login, endpoints.refresh, endpoints.logout]

/** Abas do navegador compartilham os tokens: só uma renova por vez. */
const comTrava = <T>(acao: () => Promise<T>): Promise<T> =>
  navigator.locks
    ? navigator.locks.request("orion:renovar-token", acao)
    : acao()

// Várias requisições podem receber 401 juntas: uma única renovação atende todas.
let renovando: Promise<string> | null = null

function renovarAccessToken(recusado: string | null) {
  renovando ??= comTrava(async () => {
    // Outra aba pode ter renovado enquanto esta esperava. O refresh token é de
    // uso único: reenviar o antigo faria o backend encerrar todas as sessões.
    const atual = authStorage.accessToken()
    if (atual && atual !== recusado) return atual

    const refresh_token = authStorage.refreshToken()
    if (!refresh_token) throw new SessaoEncerrada()
    try {
      // Instância sem interceptors, para não entrar em loop.
      const { data } = await axios.post<Tokens>(
        endpoints.refresh,
        { refresh_token },
        { baseURL, timeout },
      )
      authStorage.salvar(data)
      return data.access_token
    } catch (erro) {
      if (isAxiosError(erro) && erro.response?.status === 401) throw new SessaoEncerrada()
      throw erro
    }
  }).finally(() => {
    renovando = null
  })
  return renovando
}

/** O servidor recusou a renovação: só um novo login resolve. */
class SessaoEncerrada extends Error {}

api.interceptors.request.use((config) => {
  const token = authStorage.accessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as Retentavel | undefined
    const expirou =
      error.response?.status === 401 &&
      config &&
      !config._retry &&
      !SEM_RENOVACAO.includes(config.url ?? "")
    if (!expirou) return Promise.reject(error)

    // Token de acesso expirado (15 min): renova e repete a requisição uma vez.
    config._retry = true
    const recusado = String(config.headers.Authorization ?? "").replace("Bearer ", "") || null
    try {
      await renovarAccessToken(recusado)
    } catch (erro) {
      if (erro instanceof SessaoEncerrada) {
        authStorage.limpar()
        window.dispatchEvent(new Event(SESSAO_EXPIRADA))
        return Promise.reject(error)
      }
      // Rede ou servidor fora do ar: a sessão continua válida, só esta chamada falha.
      return Promise.reject(erro)
    }
    return api(config)
  },
)
