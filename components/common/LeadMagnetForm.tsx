'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Download, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  CONSENT_TEXT,
  COUNTRY_OPTIONS,
  createFormStartTracker,
  submitLead,
} from '@/lib/leads/client'
import { TurnstileWidget, turnstileConfigured } from '@/components/analytics/TurnstileWidget'

const schema = z.object({
  firstname: z.string().trim().min(2, 'Please enter your first name').max(100),
  email: z.email('Please enter a valid work email').max(254),
  company: z.string().trim().min(1, 'Please enter your company name').max(200),
  country: z.string().min(1, 'Please select your country'),
  marketing: z.boolean(),
  hp: z.string(),
})

type FormData = z.infer<typeof schema>

interface LeadMagnetFormProps {
  assetId: string
  assetTitle: string
  /** @deprecated files are served via signed links; kept for call-site compatibility */
  fileName?: string
  /** Analytics: where the form sits, e.g. 'resources_section', 'insight_sidebar'. */
  formLocation?: string
  className?: string
}

export function LeadMagnetForm({ assetId, assetTitle, formLocation, className }: LeadMagnetFormProps) {
  const router = useRouter()
  const [renderedAt] = useState(() => Date.now())
  const [serverError, setServerError] = useState<string | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileReset, setTurnstileReset] = useState(0)
  const onFormStart = useMemo(
    () => createFormStartTracker('lead_magnet', `lead_magnet:${assetId}`, formLocation),
    [assetId, formLocation],
  )

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { firstname: '', email: '', company: '', country: '', marketing: false, hp: '' },
  })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    if (turnstileConfigured && !turnstileToken) {
      setServerError('Please complete the security check.')
      return
    }
    const result = await submitLead({
      formType: 'lead_magnet',
      assetId,
      fields: {
        firstname: data.firstname.trim(),
        email: data.email.trim(),
        company: data.company.trim(),
        country: data.country,
      },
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
        if (field in schema.shape && messages?.[0]) setError(field as keyof FormData, { message: messages[0] })
      }
    }
    if (turnstileConfigured) setTurnstileReset((n) => n + 1)
  }

  const inputClass = (hasError: boolean) =>
    cn(
      'w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none',
      'transition-colors focus:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white',
      hasError ? 'border-red-500' : 'border-slate-300',
    )
  const idp = `lm-${assetId}`

  return (
    <div className={cn('w-full', className)}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        onFocusCapture={onFormStart}
        className="space-y-3"
        noValidate
        data-form="lead_magnet"
        aria-label={`Download ${assetTitle}`}
      >
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${idp}-hp`}>Leave this field empty</label>
          <input id={`${idp}-hp`} type="text" tabIndex={-1} autoComplete="off" {...register('hp')} />
        </div>

        <div>
          <label htmlFor={`${idp}-firstname`} className="sr-only">
            First name
          </label>
          <input
            id={`${idp}-firstname`}
            {...register('firstname')}
            type="text"
            placeholder="First name"
            autoComplete="given-name"
            className={inputClass(!!errors.firstname)}
          />
          {errors.firstname && <p className="mt-1 text-xs text-red-600">{errors.firstname.message}</p>}
        </div>

        <div>
          <label htmlFor={`${idp}-email`} className="sr-only">
            Work email
          </label>
          <input
            id={`${idp}-email`}
            {...register('email')}
            type="email"
            placeholder="Work email"
            autoComplete="email"
            inputMode="email"
            className={inputClass(!!errors.email)}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor={`${idp}-company`} className="sr-only">
            Company name
          </label>
          <input
            id={`${idp}-company`}
            {...register('company')}
            type="text"
            placeholder="Company name"
            autoComplete="organization"
            className={inputClass(!!errors.company)}
          />
          {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
        </div>

        <div>
          <label htmlFor={`${idp}-country`} className="sr-only">
            Country
          </label>
          <select
            id={`${idp}-country`}
            {...register('country')}
            autoComplete="country-name"
            className={inputClass(!!errors.country)}
          >
            <option value="">Country</option>
            {COUNTRY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          {errors.country && <p className="mt-1 text-xs text-red-600">{errors.country.message}</p>}
        </div>

        <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
          <input type="checkbox" {...register('marketing')} className="mt-0.5 h-4 w-4 shrink-0 rounded accent-blue-600" />
          <span>{CONSENT_TEXT.marketing}</span>
        </label>

        <TurnstileWidget onToken={setTurnstileToken} theme="light" resetKey={turnstileReset} />

        {serverError && (
          <p role="alert" className="text-xs text-red-600">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-brand-500 disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {isSubmitting ? 'Sending…' : 'Get the free download'}
        </button>

        <p className="text-center text-[11px] leading-relaxed text-slate-500">
          {CONSENT_TEXT.processingLead}{' '}
          <Link href="/privacy" className="underline hover:text-slate-700">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </div>
  )
}
