'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Menu, X, ArrowRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { navigation, PRIMARY_CTA, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { servicePillars, shortServiceName } from '@/data/services'
import { NavItem } from '@/types'
import { company, whatsappLink } from '@/data/company'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'
import { ServiceIcon } from '@/components/sections/ServiceIcon'

/**
 * Site header. The logo is the hero of the bar (owner request, Dec 2026):
 * 64px tall at the top of the page, easing to 44px once the page scrolls.
 * Black glass bar, red underline for the active item, one primary CTA.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const pathname = usePathname()

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 24)
  }, [])

  useEffect(() => {
    // Sync once on mount (e.g. reload mid-page) without a synchronous setState in the effect body.
    const raf = requestAnimationFrame(handleScroll)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])

  // Close menus on navigation: adjust state during render instead of in an effect.
  const [lastPathname, setLastPathname] = useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setMobileOpen(false)
    setActiveDropdown(null)
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-[background-color,box-shadow] duration-300',
        scrolled || mobileOpen ? 'bg-[#080809]/85 backdrop-blur-xl' : 'bg-[#080809]/40 backdrop-blur-md',
      )}
      style={{
        boxShadow: scrolled ? 'inset 0 -1px 0 rgba(255,255,255,0.08)' : 'inset 0 -1px 0 rgba(255,255,255,0.03)',
      }}
    >
      {/* Brand accent line */}
      <div
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{ background: 'linear-gradient(90deg, transparent, #E11D2A 30%, #ff5a61 50%, #E11D2A 70%, transparent)' }}
        aria-hidden
      />
      <nav
        className={cn(
          'container-xl flex items-center justify-between gap-6 transition-[height] duration-300',
          scrolled ? 'h-[4.25rem]' : 'h-20 md:h-24',
        )}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${company.brand} homepage`}>
          <Image
            src="/logo.png"
            alt={company.brand}
            width={1486}
            height={567}
            className={cn(
              'w-auto transition-[height] duration-300',
              scrolled ? 'h-10 md:h-11' : 'h-12 md:h-16',
            )}
            priority
          />
        </Link>

        {/* Desktop nav */}
        <ul className="hidden items-stretch gap-1 self-stretch lg:flex" role="list">
          {navigation.map((item) => (
            <NavLink
              key={item.href + item.label}
              item={item}
              activeDropdown={activeDropdown}
              setActiveDropdown={setActiveDropdown}
            />
          ))}
        </ul>

        {/* Desktop CTAs: WhatsApp (secondary) + one primary button */}
        <div className="hidden items-center gap-5 lg:flex">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white"
            data-cta="header_whatsapp"
            aria-label="Chat with us on WhatsApp"
          >
            <WhatsAppIcon size={16} />
            WhatsApp
          </a>
          <Link href={PRIMARY_CTA.href} className="btn-primary px-6 py-3 text-sm" data-cta="header_primary">
            {PRIMARY_CTA.label}
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-white/80 ring-1 ring-white/10 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="max-h-[calc(100dvh-5rem)] overflow-y-auto bg-[#080809] lg:hidden"
            style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)' }}
          >
            <div className="container-xl py-5">
              <ul className="space-y-1" role="list">
                {navigation.map((item) => (
                  <li key={item.href + item.label}>
                    {item.children ? (
                      <MobileAccordion item={item} />
                    ) : (
                      <Link
                        href={item.href}
                        className="block rounded-xl px-4 py-3 text-lg font-semibold text-white/85 hover:bg-white/5 hover:text-white"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-col gap-3 pt-5" style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)' }}>
                <Link href={PRIMARY_CTA.href} className="btn-primary text-center text-sm" data-cta="mobile_primary">
                  {PRIMARY_CTA.label}
                </Link>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost-dark"
                  data-cta="mobile_whatsapp"
                >
                  <WhatsAppIcon size={15} />
                  {SECONDARY_CTA_LABEL}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function NavLink({
  item,
  activeDropdown,
  setActiveDropdown,
}: {
  item: NavItem
  activeDropdown: string | null
  setActiveDropdown: (v: string | null) => void
}) {
  const pathname = usePathname()
  const isActive = item.href === '/'
    ? pathname === '/'
    : pathname === item.href || pathname.startsWith(item.href + '/')
  const isOpen = activeDropdown === item.label

  const underline = (
    <span
      className={cn(
        'absolute -bottom-0.5 left-4 right-4 h-0.5 origin-left rounded-full bg-cta transition-transform duration-300',
        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
      )}
      aria-hidden
    />
  )

  if (!item.children) {
    return (
      <li className="flex items-center">
        <Link
          href={item.href}
          className={cn(
            'group relative block rounded-lg px-4 py-2 text-[0.9375rem] font-semibold transition-colors',
            isActive ? 'text-white' : 'text-white/70 hover:text-white',
          )}
        >
          {item.label}
          {underline}
        </Link>
      </li>
    )
  }

  const isMegaMenu = item.label === 'Services'

  return (
    <li
      className={cn('flex items-center', !isMegaMenu && 'relative')}
      onMouseEnter={() => setActiveDropdown(item.label)}
      onMouseLeave={() => setActiveDropdown(null)}
    >
      <button
        className={cn(
          'group relative flex items-center gap-1 rounded-lg px-4 py-2 text-[0.9375rem] font-semibold transition-colors',
          isActive || isOpen ? 'text-white' : 'text-white/70 hover:text-white',
        )}
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setActiveDropdown(isOpen ? null : item.label)}
      >
        {item.label}
        <ChevronDown
          size={14}
          className={cn('text-white/40 transition-transform duration-200', isOpen && 'rotate-180 text-brand-400')}
        />
        {underline}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={cn(
              'absolute top-full pt-3',
              isMegaMenu ? 'inset-x-0 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8' : 'left-0 w-64',
            )}
            role="menu"
          >
            <div
              className="overflow-hidden rounded-3xl bg-[#0d0d10]/95 backdrop-blur-xl"
              style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 30px 80px -20px rgba(0,0,0,0.8)' }}
            >
              {isMegaMenu ? (
                <ServicesMegaMenu onNavigate={() => setActiveDropdown(null)} />
              ) : (
                <div className="p-2">
                  {item.children.map((child) => (
                    <Link
                      key={child.href + child.label}
                      href={child.href}
                      onClick={() => setActiveDropdown(null)}
                      className="group/item flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
                      role="menuitem"
                    >
                      {child.label}
                      <ArrowRight
                        size={12}
                        className="-translate-x-1 text-brand-400 opacity-0 transition-all group-hover/item:translate-x-0 group-hover/item:opacity-100"
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

/** Services mega menu: one column per pillar (data/services.ts servicePillars). */
function ServicesMegaMenu({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_17rem]">
      {servicePillars.map((pillar) => (
        <div key={pillar.id} className="border-r border-white/[0.06] p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <ServiceIcon name={pillar.icon} size={16} className="h-8 w-8 rounded-xl" />
            <p className="text-xs font-bold uppercase leading-tight tracking-wider text-white/50">{pillar.name}</p>
          </div>
          <ul className="space-y-0.5">
            {pillar.serviceIds.map((id) => (
              <li key={id}>
                <Link
                  href={`/solutions#${id}`}
                  onClick={onNavigate}
                  className="block rounded-lg px-2 py-2 text-sm font-medium leading-snug text-white/75 transition-colors hover:bg-white/5 hover:text-white"
                  role="menuitem"
                >
                  {shortServiceName(id)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div
        className="flex flex-col justify-between p-6"
        style={{ background: 'radial-gradient(ellipse at 100% 0%, rgba(225,29,42,0.25), transparent 65%)' }}
      >
        <div>
          <p className="font-display text-lg font-bold leading-snug text-white">
            One Dynamics 365 partner, from licence to long-term support.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/55">
            In-house consultants in Dubai and Bengaluru. No subcontracting.
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/solutions"
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-brand-300"
            role="menuitem"
          >
            All services <ArrowUpRight size={14} aria-hidden />
          </Link>
          <Link
            href={PRIMARY_CTA.href}
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 hover:text-brand-300"
            data-cta="nav_primary"
            role="menuitem"
          >
            {PRIMARY_CTA.label} <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  )
}

function MobileAccordion({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false)
  const isServices = item.label === 'Services'

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-lg font-semibold text-white/85 hover:bg-white/5 hover:text-white"
        aria-expanded={open}
      >
        {item.label}
        <ChevronDown
          size={18}
          className={cn('text-white/40 transition-transform duration-200', open && 'rotate-180 text-brand-400')}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden pl-4"
          >
            {isServices ? (
              <div className="space-y-4 py-2">
                {servicePillars.map((pillar) => (
                  <div key={pillar.id}>
                    <p className="px-4 pb-1 text-[11px] font-bold uppercase tracking-wider text-brand-400">
                      {pillar.name}
                    </p>
                    <ul role="list">
                      {pillar.serviceIds.map((id) => (
                        <li key={id}>
                          <Link
                            href={`/solutions#${id}`}
                            className="block rounded-lg px-4 py-2 text-sm font-medium text-white/65 hover:bg-white/5 hover:text-white"
                          >
                            {shortServiceName(id)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <Link href="/solutions" className="block px-4 py-2 text-sm font-semibold text-white">
                  All services →
                </Link>
              </div>
            ) : (
              <ul role="list">
                {item.children?.map((child) => (
                  <li key={child.href + child.label}>
                    <Link
                      href={child.href}
                      className="block rounded-lg px-4 py-2.5 text-sm font-medium text-white/65 hover:bg-white/5 hover:text-white"
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
