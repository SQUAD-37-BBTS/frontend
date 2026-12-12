import { useEffect, useState } from "react"
import { Link } from "react-router"
import { ConfirmarDialog } from "@/components/common/ConfirmarDialog"
import { useUltimo } from "@/hooks/use-ultimo"
import { avisar } from "@/lib/avisos"
import { linkCatalogo } from "@/lib/catalogo"
import { desativarPessoa } from "@/services/adminService"
import { listarAtivos } from "@/services/ativosService"
import type { Ativo, Pessoa } from "@/types"

const LIMITE = 100

interface Props {
  /** Pessoa a desativar; null mantém o diálogo fechado. */
  pessoa: Pessoa | null
  onFechar: () => void
  onDesativada: () => void
}

/** Confirma a desativação mostrando quais ativos ficarão sem Owner. */
export function DesativarPessoaDialog({ pessoa, onFechar, onDesativada }: Props) {
  const [orfaos, setOrfaos] = useState<Ativo[] | "carregando" | "erro">("carregando")
  const [parcial, setParcial] = useState(false)
  const mostrada = useUltimo(pessoa)

  useEffect(() => {
    if (!pessoa) return
    const controller = new AbortController()
    setOrfaos("carregando")
    listarAtivos(
      { pessoa_id: pessoa.id, tipo_papel: "Owner", limite: LIMITE },
      controller.signal,
    )
      .then(({ dados, total }) => {
        setParcial(total > dados.length)
        setOrfaos(
          dados.filter(
            (a) =>
              a.situacao !== "Descontinuado" &&
              !a.papel_ativo.some(
                (p) =>
                  p.tipo_papel === "Owner" &&
                  p.pessoa.id !== pessoa.id &&
                  p.pessoa.ativo !== false,
              ),
          ),
        )
      })
      .catch(() => {
        if (!controller.signal.aborted) setOrfaos("erro")
      })
    return () => controller.abort()
  }, [pessoa])

  return (
    <ConfirmarDialog
      aberto={pessoa !== null}
      onFechar={onFechar}
      titulo="Desativar esta pessoa?"
      descricao={
        mostrada &&
        `${mostrada.nome} perderá o acesso ao sistema agora e não poderá receber novos papéis. O histórico é mantido, e um Admin pode reativar depois.`
      }
      rotuloConfirmar="Desativar"
      destrutivo
      bloqueado={orfaos === "carregando"}
      onConfirmar={async () => {
        if (!pessoa) return
        await desativarPessoa(pessoa.id)
        avisar("Pessoa desativada.")
        onDesativada()
      }}
    >
      {orfaos === "carregando" ? (
        <p role="status" className="text-muted-foreground">
          Verificando os ativos desta pessoa...
        </p>
      ) : orfaos === "erro" ? (
        <p className="rounded-lg bg-tone-atencao-fundo px-4 py-3 text-tone-atencao">
          Não foi possível verificar quais ativos ficarão sem Owner.
        </p>
      ) : (
        orfaos.length > 0 && (
          <div className="surgir grid gap-2 rounded-lg bg-tone-atencao-fundo px-4 py-3 text-tone-atencao">
            <p className="font-medium">
              {parcial ? "Entre outros, ficarão" : orfaos.length === 1 ? "Ficará" : "Ficarão"} sem
              Owner:
            </p>
            <ul className="max-h-32 list-disc overflow-y-auto pl-5">
              {orfaos.map((a) => (
                <li key={a.id}>{a.nome}</li>
              ))}
            </ul>
            <p>
              Atribua outro Owner antes ou acompanhe depois em{" "}
              <Link to={linkCatalogo({ sem_owner: true })} className="underline">
                ativos sem Owner
              </Link>
              .
            </p>
          </div>
        )
      )}
    </ConfirmarDialog>
  )
}
