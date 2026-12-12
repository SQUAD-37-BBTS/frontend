import { cn } from "@/lib/utils"

// Visto do Brasil, o cinturão de Órion sobe para a direita.
const PONTOS = [
  [4, 16],
  [14, 10],
  [24, 4],
] as const

/**
 * As Três Marias: uma estrela por passo de governança (Owner, questionário e
 * decisão). Acesa é o passo resolvido; o texto ao lado diz o que falta.
 */
export function Cinturao({ acesas, className }: { acesas: readonly boolean[]; className?: string }) {
  return (
    <svg viewBox="0 0 28 20" aria-hidden className={cn("h-5 w-7 shrink-0", className)}>
      <path d="M7.9 13.7 10.1 12.3M17.9 7.7 20.1 6.3" className="stroke-input" strokeWidth={1} />
      {PONTOS.map(([x, y], i) =>
        acesas[i] ? (
          <circle key={i} cx={x} cy={y} r={3.75} className="fill-primary" />
        ) : (
          <circle key={i} cx={x} cy={y} r={3} className="fill-none stroke-input" strokeWidth={1.5} />
        ),
      )}
    </svg>
  )
}

/** Espera curta, dentro de botões e textos: as três acendem em sequência. */
export function Carregando({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 20" aria-hidden className={cn("h-3.5 w-5 shrink-0", className)}>
      {PONTOS.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={4}
          className="piscar origin-center fill-current [transform-box:fill-box]"
          style={{ animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </svg>
  )
}
