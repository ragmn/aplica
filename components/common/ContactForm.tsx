'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Send, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { company } from '@/data/company'
import {
  BOOKING_IS_EXTERNAL,
  BOOKING_URL,
  CONSENT_TEXT,
  COUNTRY_OPTIONS,
  CURRENT_ERP_OPTIONS,
  PRODUCT_INTEREST_OPTIONS,
  TIMELINE_OPTIONS,
  createFormStartTracker,
  splitName,
  submitLead,
} from '@/lib/leads/client'
import { TurnstileWidget, turnstileConfigured } from '@/components/analytics/TurnstileWidget'

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.email('Please enter a valid work email').max(254),
  phone: z
    .string()
    .trim()
    .max(25)
    .refine((v) => v === '' || /^[+()\d\s.-]{6,25}$/.test(v), 'Please enter a valid phone number'),
  company: z.string().trim().min(1, 'Please enter your company name').max(200),
  country: z.string().min(1, 'Please select your country'),
  product_interest: z.string(),
  current_erp: z.string(),
  implementation_timeline: z.string(),
  message: z.string().max(5000),
  marketing: z.boolean(),
  hp: z.string(),
})

type FormData = z.infer<typeof schema>

interface ContactFormProps {
  /** 'dark' for dark sections (default), 'light' for white backgrounds. */
  variant?: 'dark' | 'light'
  /** Show the "book a call" link (HubSpot Meetings / Calendly / contact). */
  showBooking?: boolean
  /** @deprecated use showBooking */
  showCalendly?: boolean
  /** Analytics: where the form sits, e.g. 'contact_page', 'final_cta'. */
  formLocation?: string
  className?: string
}

const styles = {
  dark: {
    label: 'text-slate-300',
    input:
      'bg-white/5 text-white placeholder-slate-500 border-white/15 focus-visible:ring-offset-slate-950 [&>option]:bg-slate-900 [&>option]:text-white',
    error: 'text-red-400',
    errorBox: 'bg-red-500/10 text-red-300',
    note: 'text-slate-400',
    link: 'text-brand-300 hover:text-brand-200',
    check: 'border-white/30 bg-white/5',
  },
  light: {
    label: 'text-slate-700',
    input:
      'bg-white text-slate-900 placeholder-slate-400 border-slate-300 focus-visible:ring-offset-white',
    error: 'text-red-600',
    errorBox: 'bg-red-50 text-red-700',
    note: 'text-slate-500',
    link: 'text-cta hover:text-cta-dark',
    check: 'border-slate-300 bg-white',
  },
} as const

export function ContactForm({
  variant = 'dark',
  showBooking,
  showCalendly,
  formLocation,
  className,
}: ContactFormProps) {
  const router = useRouter()
  const s = styles[variant]
  const withBooking = showBooking ?? showCalendly ?? true
  const [renderedAt] = useState(() => Date.now())
  const [serverError, setServerError] = useState<string | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileReset, setTurnstileReset] = useState(0)
  const onFormStart = useMemo(() => createFormStartTracker('contact', 'contact', formLocation), [formLocation])

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      company: '',
      country: '',
      product_interest: '',
      current_erp: '',
      implementation_timeline: '',
      message: '',
      marketing: false,
      hp: '',
    },
  })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    if (turnstileConfigured && !turnstileToken) {
      setServerError('Please complete the security check above the button.')
      return
    }
    const { firstname, lastname } = splitName(data.name)
    const fields: Record<string, string> = {
      firstname,
      lastname,
      email: data.email.trim(),
      phone: data.phone.trim(),
      company: data.company.trim(),
      country: data.country,
      product_interest: data.product_interest,
      current_erp: data.current_erp,
      implementation_timeline: data.implementation_timeline,
      message: data.message.trim(),
    }
    const result = await submitLead({
      formType: 'contact',
      fields,
      consent: { process: true, marketing: data.marketing },
      turnstileToken: turnstileToken ?? undefined,
      hp: data.hp,
      renderedAt,
    })
    if (result.ok) {
      router.push(result.redirectTo)
      return
    }
    setServerError(result.error)
    if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        const key = field === 'firstname' || field === 'lastname' ? 'name' : field
        if (key in schema.shape && messages?.[0]) {
          setError(key as keyof FormData, { message: messages[0] })
        }
      }
    }
    if (turnstileConfigured) setTurnstileReset((n) => n + 1)
  }

  const inputClass = (hasError: boolean) =>
    cn(
      'w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors',
      'focus:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1',
      s.input,
      hasError && 'border-red-500',
    )
  const labelClass = cn('mb-1.5 block text-xs font-medium', s.label)
  const errorText = (msg?: string) => (msg ? <p className={cn('mt-1 text-xs', s.error)}>{msg}</p> : null)

  return (
    <div className={cn('w-full', className)}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        onFocusCapture={onFormStart}
        className="space-y-4"
        noValidate
        data-form="contact"
      >
        {/* Honeypot: hidden from people, filled by bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="cf-hp-check">Leave this field empty</label>
          <input id="cf-hp-check" type="text" tabIndex={-1} autoComplete="off" {...register('hp')} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-name" className={labelClass}>
              Full name *
            </label>
            <input
              id="cf-name"
              {...register('name')}
              type="text"
              autoComplete="name"
              className={inputClass(!!errors.name)}
              placeholder="Your full name"
              aria-invalid={!!errors.name}
            />
            {errorText(errors.name?.message)}
          </div>
          <div>
            <label htmlFor="cf-email" className={labelClass}>
              Work email *
            </label>
            <input
              id="cf-email"
              {...register('email')}
              type="email"
              autoComplete="email"
              inputMode="email"
              className={inputClass(!!errors.email)}
              placeholder="name@company.com"
              aria-invalid={!!errors.email}
            />
            {errorText(errors.email?.message)}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-phone" className={labelClass}>
              Phone / WhatsApp
            </label>
            <input
              id="cf-phone"
              {...register('phone')}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              className={inputClass(!!errors.phone)}
              placeholder="+971 50 123 4567"
              aria-invalid={!!errors.phone}
            />
            {errorText(errors.phone?.message)}
          </div>
          <div>
            <label htmlFor="cf-company" className={labelClass}>
              Company *
            </label>
            <input
              id="cf-company"
              {...register('company')}
              type="text"
              autoComplete="organization"
              className={inputClass(!!errors.company)}
              placeholder="Company name"
              aria-invalid={!!errors.company}
            />
            {errorText(errors.company?.message)}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-country" className={labelClass}>
              Country *
            </label>
            <select
              id="cf-country"
              {...register('country')}
              autoComplete="country-name"
              className={inputClass(!!errors.country)}
              aria-invalid={!!errors.country}
            >
              <option value="">Select country</option>
              {COUNTRY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            {errorText(errors.country?.message)}
          </div>
          <div>
            <label htmlFor="cf-product" className={labelClass}>
              What are you interested in?
            </label>
            <select id="cf-product" {...register('product_interest')} className={inputClass(false)}>
              <option value="">Select an option</option>
              {PRODUCT_INTEREST_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-erp" className={labelClass}>
              Current system
            </label>
            <select id="cf-erp" {...register('current_erp')} className={inputClass(false)}>
              <option value="">Select an option</option>
              {CURRENT_ERP_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cf-timeline" className={labelClass}>
              When do you plan to start?
            </label>
            <select id="cf-timeline" {...register('implementation_timeline')} className={inputClass(false)}>
              <option value="">Select an option</option>
              {TIMELINE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="cf-message" className={labelClass}>
            How can we help? <span className="font-normal opacity-80">(optional)</span>
          </label>
          <textarea
            id="cf-message"
            {...register('message')}
            rows={4}
            className={cn(inputClass(!!errors.message), 'resize-none')}
            placeholder="Your current system, number of users, entities or go-live date…"
          />
          {errorText(errors.message?.message)}
        </div>

        <label className={cn('flex items-start gap-3 text-xs leading-relaxed', s.note)}>
          <input
            type="checkbox"
            {...register('marketing')}
            className={cn('mt-0.5 h-4 w-4 shrink-0 rounded accent-blue-600', s.check)}
          />
          <span>{CONSENT_TEXT.marketing}</span>
        </label>

        <TurnstileWidget
          onToken={setTurnstileToken}
          theme={variant === 'dark' ? 'dark' : 'light'}
          resetKey={turnstileReset}
        />

        {serverError && (
          <p role="alert" className={cn('rounded-lg px-4 py-3 text-sm', s.errorBox)}>
            {serverError} If the problem continues, email{' '}
            <a href={`mailto:${company.primaryEmail}`} className="underline">
              {company.primaryEmail}
            </a>
            .
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-110 hover:shadow-brand-500/40 active:scale-95 disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {isSubmitting ? 'Sending…' : 'Request my free consultation'}
        </button>

        <p className={cn('text-xs leading-relaxed', s.note)}>
          {CONSENT_TEXT.processingLead}{' '}
          <Link href="/privacy" className={cn('underline', s.link)}>
            Privacy Policy
          </Link>
          .
        </p>

        {withBooking && (
          <p className={cn('text-center text-sm', s.note)}>
            Prefer to talk?{' '}
            <a
              href={BOOKING_URL}
              {...(BOOKING_IS_EXTERNAL ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              data-cta="contact_form_book_call"
              className={cn('font-medium', s.link)}
            >
              Book a 30-minute call →
            </a>
          </p>
        )}
      </form>
    </div>
  )
}
