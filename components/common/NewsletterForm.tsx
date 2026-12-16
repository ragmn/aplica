'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { z } from 'zod'
import { cn } from '@/lib/utils'
import { createFormStartTracker, submitLead } from '@/lib/leads/client'

const emailSchema = z.email()

/**
 * Footer newsletter sign-up (dark background). Email only; subscribing is the
 * marketing opt-in. Redirects to /thank-you/newsletter, which fires
 * newsletter_signup.
 */
export function NewsletterForm({ className }: { className?: string }) {
  const router = useRouter()
  const [renderedAt] = useState(() => Date.now())
  const [email, setEmail] = useState('')
  const [hp, setHp] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading'>('idle')
  const [error, setError] = useState<string | null>(null)
  const onFormStart = useMemo(() => createFormStartTracker('newsletter', 'newsletter', 'footer'), [])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const value = email.trim()
    if (!emailSchema.safeParse(value).success) {
      setError('Please enter a valid email address.')
      return
    }
    setStatus('loading')
    const result = await submitLead({
      formType: 'newsletter',
      fields: { email: value },
      consent: { process: true, marketing: true },
      hp,
      renderedAt,
    })
    if (result.ok) {
      router.push(result.redirectTo)
      return
    }
    setStatus('idle')
    setError(result.fieldErrors?.email?.[0] ?? result.error)
  }

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={onFormStart}
      noValidate
      data-form="newsletter"
      className={cn('w-full', className)}
    >
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="nl-hp-check">Leave this field empty</label>
        <input
          id="nl-hp-check"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={hp}
          onChange={(e) => setHp(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="nl-email" className="sr-only">
          Work email
        </label>
        <input
          id="nl-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your work email"
          aria-invalid={!!error}
          className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-cta px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cta-dark disabled:opacity-60"
        >
          {status === 'loading' ? <Loader2 size={14} className="animate-spin" aria-hidden /> : null}
          Subscribe
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-brand-400">
          {error}
        </p>
      )}
      <p className="mt-2 text-[11px] leading-relaxed text-white/40">
        By subscribing, you agree to receive Dynamics 365 insights from Aplica Technologies. You can unsubscribe at
        any time. See our{' '}
        <Link href="/privacy" className="underline hover:text-white">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  )
}
