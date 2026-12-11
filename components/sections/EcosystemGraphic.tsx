import type { LucideIcon } from 'lucide-react'
import { BarChart3, Building2, Factory, Receipt, Users, Wallet, LayoutGrid } from 'lucide-react'

/**
 * Decorative hero illustration: the Dynamics 365 products and GCC/India
 * localisation Aplica delivers. Server component, CSS only, no blur filters
 * (cheap to paint). Hidden from assistive tech because the hero copy and the
 * services section already say the same thing in text.
 */

interface Node {
  label: string
  Icon: LucideIcon
  position: string
  shape: 'tile' | 'circle'
  hoverColor: string
}

const nodes: Node[] = [
  { label: 'Business Central', Icon: Building2, position: 'top-[4%] left-1/2 -translate-x-1/2', shape: 'tile', hoverColor: 'group-hover:text-blue-500' },
  { label: 'Finance & Operations', Icon: Factory, position: 'bottom-[4%] left-1/2 -translate-x-1/2', shape: 'tile', hoverColor: 'group-hover:text-indigo-500' },
  { label: 'CRM & Sales', Icon: Users, position: 'top-1/2 left-[2%] -translate-y-1/2', shape: 'tile', hoverColor: 'group-hover:text-cyan-500' },
  { label: 'Power BI', Icon: BarChart3, position: 'top-1/2 right-[2%] -translate-y-1/2', shape: 'tile', hoverColor: 'group-hover:text-amber-500' },
  { label: 'e-Invoicing', Icon: Receipt, position: 'top-[12%] right-[10%]', shape: 'circle', hoverColor: 'group-hover:text-emerald-500' },
  { label: 'Payroll & WPS', Icon: Wallet, position: 'top-[12%] left-[10%]', shape: 'circle', hoverColor: 'group-hover:text-fuchsia-500' },
]

export function EcosystemGraphic() {
  return (
    <div
      className="relative mx-auto flex aspect-square w-full max-w-[520px] items-center justify-center"
      style={{
        background:
          'radial-gradient(circle at 50% 50%, rgba(59,130,246,0.14) 0%, rgba(139,92,246,0.08) 40%, transparent 70%)',
      }}
      aria-hidden
    >
      {/* Connecting lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="eco-line-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {[
          'M50 50 L50 15',
          'M50 50 L50 85',
          'M50 50 L15 50',
          'M50 50 L85 50',
          'M50 50 L80 22',
          'M50 50 L20 22',
        ].map((d) => (
          <path key={d} d={d} stroke="url(#eco-line-grad)" strokeWidth="0.4" fill="none" strokeDasharray="1 1" />
        ))}
      </svg>

      {/* Centre */}
      <div className="absolute z-20 flex h-[36%] w-[36%] flex-col items-center justify-center rounded-[2rem] border border-white bg-white/90 p-3 text-center shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-blue-500/30">
          <LayoutGrid className="h-7 w-7 text-white" strokeWidth={1.5} />
        </div>
        <p className="font-display text-lg font-extrabold leading-tight text-slate-800">Dynamics 365</p>
        <p className="mt-1 text-xs font-medium leading-tight text-slate-500">Localised for the GCC and India</p>
      </div>

      {/* Satellites */}
      {nodes.map(({ label, Icon, position, shape, hoverColor }) => (
        <div
          key={label}
          className={`group absolute z-10 flex aspect-square flex-col items-center justify-center border border-white bg-white/80 p-2 text-center shadow-lg transition-transform duration-300 hover:scale-105 ${position} ${
            shape === 'circle' ? 'w-[21%] rounded-full' : 'w-[24%] rounded-3xl'
          }`}
        >
          <Icon className={`mb-1.5 h-7 w-7 text-slate-400 transition-colors ${hoverColor}`} strokeWidth={1.5} />
          <span className="text-xs font-semibold leading-tight text-slate-700 xl:text-sm">{label}</span>
        </div>
      ))}
    </div>
  )
}
