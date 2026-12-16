import {
  Building2,
  Cloud,
  Factory,
  Globe,
  Headphones,
  Headset,
  KeyRound,
  Layers,
  PieChart,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Wallet,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ServiceIcon as ServiceIconName } from '@/data/services'

const icons: Record<ServiceIconName, LucideIcon> = {
  Building2,
  Factory,
  Users,
  RefreshCw,
  Receipt,
  Headphones,
  PieChart,
  Smartphone,
  Globe,
  Wallet,
  Headset,
  Workflow,
  Sparkles,
  Cloud,
  ShieldCheck,
  KeyRound,
  Layers,
}

/** Icon tile used by the homepage services, the Services menu and /solutions. */
export function ServiceIcon({
  name,
  size = 20,
  className,
}: {
  name: ServiceIconName
  size?: number
  className?: string
}) {
  const Icon = icons[name]
  return (
    <span
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-brand-400 transition-colors',
        className,
      )}
      style={{
        background: 'linear-gradient(135deg, rgba(225,29,42,0.22) 0%, rgba(225,29,42,0.06) 100%)',
        boxShadow: 'inset 0 0 0 1px rgba(225,29,42,0.28)',
      }}
    >
      <Icon size={size} aria-hidden />
    </span>
  )
}
