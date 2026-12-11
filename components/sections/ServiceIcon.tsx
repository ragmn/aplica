import {
  Building2,
  Factory,
  Globe,
  Headphones,
  PieChart,
  Receipt,
  RefreshCw,
  Smartphone,
  Users,
  type LucideIcon,
} from 'lucide-react'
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
}

/** Icon tile used by the homepage services grid and /solutions. */
export function ServiceIcon({ name, size = 20 }: { name: ServiceIconName; size?: number }) {
  const Icon = icons[name]
  return (
    <span
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
      style={{ background: '#eff6ff' }}
    >
      <Icon size={size} className="text-cta" aria-hidden />
    </span>
  )
}
