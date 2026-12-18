'use client'

import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { whatsappLink } from '@/data/company'
import { useWhatsAppOffice } from '@/lib/useWhatsAppOffice'

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'> & {
  /** Pre-filled chat message */
  text?: string
  children?: ReactNode
}

/**
 * A generic WhatsApp link whose number follows the visitor's location:
 * Middle East -> Dubai, everywhere else -> Bengaluru (lib/useWhatsAppOffice.ts).
 */
export function GeoWhatsAppLink({ text, children, ...rest }: Props) {
  const office = useWhatsAppOffice()
  return (
    <a
      href={whatsappLink(office, text)}
      target="_blank"
      rel="noopener noreferrer"
      data-whatsapp-office={office.id}
      {...rest}
    >
      {children}
    </a>
  )
}
