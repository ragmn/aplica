import type { LucideIcon } from 'lucide-react'
import { BarChart3, Building2, Cloud, Factory, Receipt, Sparkles, Users, Wallet } from 'lucide-react'

/**
 * Decorative hero orbit: the Dynamics 365 stack Aplica delivers around one
 * core. Server component, CSS only (one slow rotation, disabled for reduced
 * motion in globals.css). Hidden from assistive tech: the hero copy and the
 * services section say the same thing in text.
 */

const nodes: { label: string; Icon: LucideIcon }[] = [
  { label: 'Business Central', Icon: Building2 },
  { label: 'Finance & Ops', Icon: Factory },
  { label: 'CRM', Icon: Users },
  { label: 'Power BI', Icon: BarChart3 },
  { label: 'E-invoicing', Icon: Receipt },
  { label: 'GCC payroll', Icon: Wallet },
  { label: 'Copilot', Icon: Sparkles },
  { label: 'Azure', Icon: Cloud },
]

const RADIUS = 41 // % of the container
const position = (i: number) => {
  const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2
  return {
    left: `${50 + RADIUS * Math.cos(angle)}%`,
    top: `${50 + RADIUS * Math.sin(angle)}%`,
  }
}

export function EcosystemGraphic() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden>
      {/* Rings */}
      <div className="absolute inset-[9%] rounded-full ring-1 ring-white/[0.08]" />
      <div
        className="animate-spin-slow absolute inset-[9%] rounded-full"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, rgba(225,29,42,0.55) 40deg, transparent 90deg, transparent 360deg)',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px))',
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px))',
        }}
      />
      <div className="absolute inset-[27%] rounded-full border border-dashed border-white/[0.08]" />

      {/* Core */}
      <div
        className="absolute left-1/2 top-1/2 flex h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center"
        style={{
          background: 'radial-gradient(circle at 30% 25%, #2a0d10 0%, #120a0b 55%, #0a0a0c 100%)',
          boxShadow:
            'inset 0 0 0 1px rgba(225,29,42,0.45), 0 0 80px -10px rgba(225,29,42,0.55), 0 0 0 10px rgba(225,29,42,0.05)',
        }}
      >
        <p className="font-display text-xl font-extrabold leading-tight text-white">Dynamics 365</p>
        <p className="mt-1 px-4 text-[11px] font-medium leading-tight text-white/55">
          Localised for the GCC &amp; India
        </p>
      </div>

      {/* Satellites */}
      {nodes.map(({ label, Icon }, i) => (
        <div
          key={label}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#111114]/90 py-2 pl-2 pr-3.5 text-xs font-semibold text-white/85 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] ring-1 ring-white/10 backdrop-blur"
          style={position(i)}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600/15 text-brand-400 ring-1 ring-brand-500/30">
            <Icon size={14} strokeWidth={2} />
          </span>
          {label}
        </div>
      ))}
    </div>
  )
}
