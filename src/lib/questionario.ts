// Chaves do JSON `respostas`. As quatro primeiras vêm da etapa 3 do pipeline
// (entrega parcial, seção 3.5); as demais completam a caracterização de risco.
// A API exige todas para aprovar o ativo: manter igual a `questionario.ts` do backend.
export const PERGUNTAS = [
  { chave: "usa_ia", texto: "O ativo usa IA?" },
  { chave: "usa_modelo_fundacional", texto: "Usa modelo fundacional?" },
  { chave: "usa_dados_pessoais", texto: "Possui dados pessoais?" },
  { chave: "interage_com_cliente_final", texto: "Interage com o cliente final?" },
  { chave: "decisao_automatizada", texto: "Toma decisões de forma automatizada?" },
  { chave: "supervisao_humana", texto: "Há supervisão humana das decisões?" },
] as const

export type Chave = (typeof PERGUNTAS)[number]["chave"]
