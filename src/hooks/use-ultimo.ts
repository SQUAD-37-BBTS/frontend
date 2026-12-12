import { useState } from "react"

/** Último valor não nulo: a janela que está fechando continua mostrando o que mostrava. */
export function useUltimo<T>(valor: T | null) {
  const [ultimo, setUltimo] = useState(valor)
  if (valor !== null && valor !== ultimo) setUltimo(valor)
  return valor ?? ultimo
}
