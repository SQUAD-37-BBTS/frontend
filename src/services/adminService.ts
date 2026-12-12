import { api } from "./api"
import { endpoints } from "./endpoints"
import type {
  DominioCompleto,
  LogAuditoria,
  ModeloFundacional,
  Pagina,
  PapelSistema,
  Pessoa,
  SituacaoModelo,
  Tecnologia,
} from "@/types"

interface Filtro {
  pagina?: number
  limite?: number
  busca?: string
}

const listar =
  <T, F extends Filtro = Filtro>(rota: string) =>
  (filtros: F, signal?: AbortSignal) =>
    api.get<Pagina<T>>(rota, { params: filtros, signal }).then((r) => r.data)

// ---------- Pessoas

export const listarPessoas = listar<Pessoa, Filtro & { ativo?: boolean | string }>(
  endpoints.pessoas,
)

export const buscarPessoa = (id: string) =>
  api.get<Pessoa>(endpoints.pessoaPorId(id)).then((r) => r.data)

export interface DadosPessoa {
  nome: string
  email: string
  area: string | null
  papel_sistema: PapelSistema
}

export const criarPessoa = (pessoa: DadosPessoa & { senha: string }) =>
  api.post<Pessoa>(endpoints.pessoas, pessoa).then((r) => r.data)

export const editarPessoa = (id: string, pessoa: Partial<DadosPessoa & { ativo: boolean }>) =>
  api.patch<Pessoa>(endpoints.pessoaPorId(id), pessoa).then((r) => r.data)

/** Encerra as sessões e impede novos acessos; o histórico da pessoa é mantido. */
export const desativarPessoa = (id: string) => api.delete(endpoints.pessoaPorId(id))

/** Encerra todas as sessões da pessoa, inclusive a atual. */
export const alterarSenha = (senha_atual: string, nova_senha: string) =>
  api.patch(endpoints.senha, { senha_atual, nova_senha })

// ---------- Domínios

export const listarDominios = listar<DominioCompleto>(endpoints.dominios)

export const buscarDominio = (id: string) =>
  api.get<DominioCompleto>(endpoints.dominioPorId(id)).then((r) => r.data)

export interface DadosDominio {
  nome: string
  owner_id: string
}

export const criarDominio = (dominio: DadosDominio) => api.post(endpoints.dominios, dominio)

export const editarDominio = (id: string, dominio: DadosDominio) =>
  api.patch(endpoints.dominioPorId(id), dominio)

export const removerDominio = (id: string) => api.delete(endpoints.dominioPorId(id))

// ---------- Catálogo de modelos e tecnologias

export const listarModelos = listar<ModeloFundacional, Filtro & { situacao?: string }>(
  endpoints.modelos,
)

export const buscarModelo = (id: string) =>
  api.get<ModeloFundacional>(endpoints.modeloPorId(id)).then((r) => r.data)

/** Datas em `AAAA-MM-DD`; `null` apaga o valor. */
export interface DadosModelo {
  fornecedor: string
  modelo: string
  versao_variante: string | null
  situacao: SituacaoModelo
  restricoes_uso: string | null
  responsavel_id: string
  inicio_vigencia: string | null
  proxima_revisao: string | null
}

export const criarModelo = (modelo: DadosModelo) => api.post(endpoints.modelos, modelo)

export const editarModelo = (id: string, modelo: DadosModelo) =>
  api.patch(endpoints.modeloPorId(id), modelo)

export const removerModelo = (id: string) => api.delete(endpoints.modeloPorId(id))

export const listarTecnologias = listar<Tecnologia>(endpoints.tecnologias)

export interface DadosTecnologia {
  nome_tec: string
  fornecedor: string | null
}

export const criarTecnologia = (tecnologia: DadosTecnologia) =>
  api.post(endpoints.tecnologias, tecnologia)

export const editarTecnologia = (id: string, tecnologia: DadosTecnologia) =>
  api.patch(endpoints.tecnologiaPorId(id), tecnologia)

export const removerTecnologia = (id: string) => api.delete(endpoints.tecnologiaPorId(id))

// ---------- Auditoria

export interface FiltrosAuditoria {
  pagina?: number
  limite?: number
  tabela?: string
  usuario_id?: string
  /** Dias no fuso de quem consulta, em `AAAA-MM-DD`. */
  de?: string
  ate?: string
}

/** Dia incompleto ou inválido (ex.: endereço editado à mão) não filtra. */
const instante = (dia: string | undefined, hora: string) => {
  const data = new Date(`${dia}T${hora}`)
  return dia && !Number.isNaN(data.getTime()) ? data.toISOString() : undefined
}

/** Converte os dias escolhidos no intervalo de horários que a API espera. */
export const listarAuditoria = ({ de, ate, ...filtros }: FiltrosAuditoria, signal?: AbortSignal) =>
  api
    .get<Pagina<LogAuditoria>>(endpoints.auditoria, {
      params: {
        ...filtros,
        de: instante(de, "00:00:00"),
        ate: instante(ate, "23:59:59.999"),
      },
      signal,
    })
    .then((r) => r.data)
