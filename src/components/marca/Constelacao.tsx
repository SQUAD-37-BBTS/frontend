import { cn } from "@/lib/utils"

/**
 * Órion como se vê do Brasil: posições e tamanhos seguem a ascensão reta, a
 * declinação e a magnitude reais. O cinturão (as Três Marias) é a parte acesa.
 */
const ESTRELAS = {
  betelgeuse: [523, 591, 19],
  bellatrix: [215, 558, 14],
  meissa: [318, 669, 6],
  mintaka: [286, 352, 11],
  alnilam: [329, 324, 14],
  alnitak: [376, 301, 13],
  hatysa: [321, 178, 9],
  rigel: [107, 107, 20],
  saiph: [448, 61, 12],
} as const

const LINHAS = [
  ["betelgeuse", "alnitak"],
  ["alnitak", "saiph"],
  ["rigel", "mintaka"],
  ["mintaka", "bellatrix"],
  ["betelgeuse", "bellatrix"],
  ["rigel", "saiph"],
  ["bellatrix", "meissa"],
  ["meissa", "betelgeuse"],
  ["mintaka", "alnilam"],
  ["alnilam", "alnitak"],
] as const

const CINTURAO: readonly string[] = ["mintaka", "alnilam", "alnitak"]

type Nome = keyof typeof ESTRELAS

/** Linha entre duas estrelas, sem encostar nelas. */
function traco(a: Nome, b: Nome) {
  const [x1, y1, r1] = ESTRELAS[a]
  const [x2, y2, r2] = ESTRELAS[b]
  const d = Math.hypot(x2 - x1, y2 - y1)
  // No cinturão as estrelas são vizinhas: a folga menor deixa espaço para a linha.
  const folga = CINTURAO.includes(a) && CINTURAO.includes(b) ? 6 : 12
  const ponto = (x: number, y: number, r: number, sentido: number) => {
    const t = (sentido * (r + folga)) / d
    return `${(x + (x2 - x1) * t).toFixed(1)} ${(y + (y2 - y1) * t).toFixed(1)}`
  }
  return `M${ponto(x1, y1, r1, 1)}L${ponto(x2, y2, r2, -1)}`
}

interface ConstelacaoProps {
  /** Estrela que falta: só o contorno. */
  apagada?: Nome
  className?: string
}

export function Constelacao({ apagada, className }: ConstelacaoProps) {
  return (
    <svg viewBox="60 20 510 680" aria-hidden className={cn("overflow-visible", className)}>
      {LINHAS.map(([a, b], i) => (
        <path
          key={a + b}
          d={traco(a, b)}
          pathLength={1}
          className="tracar fill-none stroke-border"
          strokeWidth={1.5}
          style={{ animationDelay: `${0.5 + i * 0.07}s` }}
        />
      ))}
      {Object.entries(ESTRELAS).map(([nome, [x, y, r]], i) => (
        <circle
          key={nome}
          cx={x}
          cy={y}
          r={r}
          className={cn(
            "acender origin-center [transform-box:fill-box]",
            nome === apagada
              ? "fill-none stroke-input"
              : CINTURAO.includes(nome)
                ? "fill-luz"
                : "fill-foreground",
          )}
          strokeWidth={1.5}
          // O cinturão acende por último.
          style={{
            animationDelay: `${CINTURAO.includes(nome) ? 1.1 + CINTURAO.indexOf(nome) * 0.16 : i * 0.06}s`,
          }}
        />
      ))}
    </svg>
  )
}
