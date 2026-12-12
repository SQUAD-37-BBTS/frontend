import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatarData } from "@/lib/ativos"
import {
  mudancasDe,
  nomeDoRegistro,
  operacaoDe,
  referencias,
  tabelaLabel,
  textoDoValor,
  type Mudanca,
} from "@/lib/auditoria"
import { cn } from "@/lib/utils"
import { fonteDominios, fontePessoas } from "@/services/opcoes"
import type { LogAuditoria } from "@/types"

interface Props {
  /** Registro a detalhar; null mantém o diálogo fechado. */
  log: LogAuditoria | null
  onFechar: () => void
}

/** O que mudou em um registro, campo a campo. */
export function AlteracaoDialog({ log, onFechar }: Props) {
  return (
    <Dialog open={log !== null} onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent className="flex max-h-[90svh] flex-col sm:max-w-2xl">
        {log && <Conteudo log={log} />}
      </DialogContent>
    </Dialog>
  )
}

function Conteudo({ log }: { log: LogAuditoria }) {
  const operacao = operacaoDe(log)
  const mudancas = mudancasDe(log)
  const compara = operacao === "Alteração"

  return (
    <>
      <DialogHeader className="pr-8">
        <DialogTitle>
          {operacao}: {(tabelaLabel[log.tabela_afetada] ?? log.tabela_afetada).toLowerCase()}
        </DialogTitle>
        <DialogDescription>
          {nomeDoRegistro(log)} · {log.pessoa.nome} em {formatarData(log.data_alteracao)}
        </DialogDescription>
      </DialogHeader>

      <div className="-mx-4 min-h-0 overflow-y-auto px-4">
        {log.motivo && (
          <p className="mb-4 text-sm">
            <span className="text-muted-foreground">Motivo:</span> {log.motivo}
          </p>
        )}
        {mudancas.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Salvo sem mudança nos campos exibidos no sistema.
          </p>
        ) : (
          <dl className="divide-y text-sm">
            {mudancas.map((m) => (
              <div
                key={m.campo}
                className={cn(
                  "grid gap-x-4 gap-y-1 py-3",
                  compara ? "sm:grid-cols-[1fr_1.2fr_1.2fr]" : "sm:grid-cols-[1fr_2.4fr]",
                )}
              >
                <dt className="font-medium">{m.rotulo}</dt>
                {operacao !== "Criação" && (
                  <Valor mudanca={m} lado="antes" rotulo={compara ? "Antes" : undefined} log={log} />
                )}
                {operacao !== "Remoção" && (
                  <Valor
                    mudanca={m}
                    lado="depois"
                    rotulo={compara ? "Depois" : undefined}
                    log={log}
                  />
                )}
              </div>
            ))}
          </dl>
        )}
      </div>
    </>
  )
}

interface ValorProps {
  mudanca: Mudanca
  lado: "antes" | "depois"
  /** Só quando há dois lados para comparar. */
  rotulo?: string
  log: LogAuditoria
}

function Valor({ mudanca, lado, rotulo, log }: ValorProps) {
  const valor = mudanca[lado]
  const tipo = referencias[mudanca.campo]
  return (
    <dd className="min-w-0 break-words whitespace-pre-line">
      {rotulo && <span className="block text-xs text-muted-foreground">{rotulo}</span>}
      {tipo === "ativo" ? (
        (log.ativo?.nome ?? "Ativo removido")
      ) : tipo && typeof valor === "string" ? (
        <NomePorId tipo={tipo} id={valor} />
      ) : (
        textoDoValor(mudanca.campo, valor)
      )}
    </dd>
  )
}

/** A auditoria guarda só o id: busca o nome atual do registro citado. */
function NomePorId({ tipo, id }: { tipo: "pessoa" | "dominio"; id: string }) {
  const [nome, setNome] = useState("...")
  useEffect(() => {
    let atual = true
    const fonte = tipo === "pessoa" ? fontePessoas : fonteDominios
    fonte
      .obter(id)
      .then((o) => atual && setNome(o.label))
      .catch(() => atual && setNome("Registro removido"))
    return () => {
      atual = false
    }
  }, [tipo, id])
  return <>{nome}</>
}
