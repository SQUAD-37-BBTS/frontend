import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUltimo } from "@/hooks/use-ultimo"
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
  const mostrado = useUltimo(log)
  return (
    <Dialog open={log !== null} onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent className="overflow-hidden sm:max-w-3xl">
        {mostrado && <Mudancas log={mostrado} />}
      </DialogContent>
    </Dialog>
  )
}

function Mudancas({ log }: { log: LogAuditoria }) {
  const operacao = operacaoDe(log)
  const mudancas = mudancasDe(log)
  const compara = operacao === "Alteração"
  const tipo = (tabelaLabel[log.tabela_afetada] ?? log.tabela_afetada).toLowerCase()
  const colunas = compara ? "sm:grid-cols-[2fr_3fr_3fr]" : "sm:grid-cols-[2fr_6fr]"

  return (
    <>
      <DialogHeader className="pr-10">
        <DialogTitle>{nomeDoRegistro(log)}</DialogTitle>
        <DialogDescription>
          {operacao} de {tipo} por {log.pessoa.nome}, em {formatarData(log.data_alteracao)}.
        </DialogDescription>
      </DialogHeader>

      <div
        // Sem botões dentro, a área que rola precisa do foco para o teclado.
        tabIndex={0}
        role="region"
        aria-label="Campos alterados"
        className="-mx-5 min-h-0 overflow-y-auto overscroll-contain px-5 pb-1 -outline-offset-2 sm:-mx-7 sm:px-7"
      >
        {log.motivo && (
          <p className="mb-5 rounded-lg bg-muted px-4 py-3">
            <span className="text-muted-foreground">Motivo:</span> {log.motivo}
          </p>
        )}
        {mudancas.length === 0 ? (
          <p className="text-muted-foreground">
            Salvo sem mudança nos campos exibidos no sistema.
          </p>
        ) : (
          <>
            {compara && (
              <div
                aria-hidden
                className={cn(
                  "sticky top-0 hidden gap-x-6 border-b border-input bg-popover pb-2 text-xs text-muted-foreground sm:grid",
                  colunas,
                )}
              >
                <span className="col-start-2">Antes</span>
                <span>Depois</span>
              </div>
            )}
            <dl className="divide-y">
              {mudancas.map((m) => (
                <div key={m.campo} className={cn("grid gap-x-6 gap-y-2 py-3.5", colunas)}>
                  <dt className={cn("text-muted-foreground", compara && "max-sm:font-medium max-sm:text-foreground")}>
                    {m.rotulo}
                  </dt>
                  {operacao !== "Criação" && (
                    <Valor
                      mudanca={m}
                      lado="antes"
                      rotulo={compara ? "Antes" : undefined}
                      log={log}
                    />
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
          </>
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
    <dd
      className={cn(
        "min-w-0 break-words whitespace-pre-line",
        rotulo && (lado === "depois" ? "font-medium" : "text-muted-foreground"),
      )}
    >
      {/* A partir de 640 px, o título da coluna já diz qual é o lado. */}
      {rotulo && (
        <span className="block text-xs font-normal text-muted-foreground sm:sr-only">{rotulo}</span>
      )}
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
