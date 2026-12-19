'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { CONSENT_TEXT, submitLead } from '@/lib/leads/client'
import { track } from '@/lib/analytics'
import type { LeadSubmitInput } from '@/lib/leads/types'
import type { CmsFormConfig, CmsFormField } from '@/lib/cms/types'
import { cn } from '@/lib/utils'
import { TurnstileWidget, turnstileConfigured } from '@/components/analytics/TurnstileWidget'

interface CampaignFormProps {
  config: CmsFormConfig
  campaignId: string
  variantId: string
  /** Lead magnet id when the page offers a download (data/content.ts id). */
  assetId?: string
  /** analytics: where the form sits (hero | section) */
  location?: string
  className?: string
}

type Values = Record<string, string | boolean>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const TEL_RE = /^\+?[0-9 ()-]{7,20}$/

const inputCls =
  'w-full rounded-lg border bg-surface-alt px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-cta focus-visible:ring-2 focus-visible:ring-cta/40'

export function CampaignForm({
  config,
  campaignId,
  variantId,
  assetId,
  location = 'hero',
  className,
}: CampaignFormProps) {
  const router = useRouter()
  // Client render time for the anti-bot time-to-submit check (same approach as ContactForm).
  const [renderedAt] = useState(() => Date.now())
  const started = useRef(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileReset, setTurnstileReset] = useState(0)
  // Same form_id as submitLead() uses for form_submit / form_error.
  const formId = `campaign${assetId ? `:${assetId}` : ''}`

  const defaults: Values = { consent_marketing: false, hp: '' }
  for (const f of config.fields) {
    defaults[f.name] = f.type === 'checkbox' ? f.defaultValue === 'true' : (f.defaultValue ?? '')
  }

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ defaultValues: defaults })

  const onFocus = () => {
    if (started.current) return
    started.current = true
    track('form_start', {
      form_id: formId,
      form_type: 'campaign',
      form_location: location,
      campaign_id: campaignId,
      variant_id: variantId,
      ...(config.leadValue != null ? { value: config.leadValue } : {}),
    })
  }

  const onSubmit = async (values: Values) => {
    setServerError(null)
    if (turnstileConfigured && !turnstileToken) {
      setServerError('Please complete the security check above the button.')
      return
    }
    const fields: Record<string, string> = {}
    for (const f of config.fields) {
      const v = values[f.name]
      if (typeof v === 'boolean') fields[f.name] = v ? 'true' : 'false'
      else if (typeof v === 'string' && v.trim()) fields[f.name] = v.trim()
    }

    const input: LeadSubmitInput = {
      formType: 'campaign',
      formGuid: config.hubspotFormGuid,
      fields,
      assetId,
      campaignId,
      variantId,
      // Submitting = agreeing to processing (statement shown above the button, as on the main site).
      consent: { process: true, marketing: values.consent_marketing === true },
      turnstileToken: turnstileToken ?? undefined,
      hp: typeof values.hp === 'string' ? values.hp : '',
      renderedAt,
    }

    let result
    try {
      result = await submitLead(input)
    } catch {
      setServerError(networkErrorMessage)
      return
    }

    if (!result.ok) {
      for (const [name, msgs] of Object.entries(result.fieldErrors ?? {})) {
        if (msgs?.[0]) setError(name, { type: 'server', message: msgs[0] })
      }
      setServerError(result.error || networkErrorMessage)
      if (turnstileConfigured) setTurnstileReset((n) => n + 1)
      return
    }

    router.push(thankYouTarget(config.thankYouRoute, result.redirectTo, result.leadId, campaignId))
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      onFocusCapture={onFocus}
      noValidate
      id={`lp-form-${campaignId}`}
      data-form-type="campaign"
      data-campaign-id={campaignId}
      className={cn('relative space-y-4', className)}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {config.fields.map((f) => (
          <Field key={f.name} field={f} register={register} error={errors[f.name]?.message as string | undefined} />
        ))}
      </div>

      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" tabIndex={-1} autoComplete="off" {...register('hp')} />
        </label>
      </div>

      <div className="space-y-3 pt-1">
        <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#E11D2A]"
            {...register('consent_marketing')}
          />
          <span>{config.marketingOptInLabel ?? CONSENT_TEXT.marketing}</span>
        </label>
      </div>

      <TurnstileWidget onToken={setTurnstileToken} theme="dark" resetKey={turnstileReset} />

      {serverError && (
        <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70"
        data-cta="lp_form_submit"
        data-cta-location={location}
      >
        {isSubmitting ? (
          <>
            <Loader2 size={16} className="animate-spin" aria-hidden />
            Sending…
          </>
        ) : (
          config.submitLabel
        )}
      </button>

      <p className="text-xs leading-relaxed text-slate-500">
        {config.consentText && <span className="mb-1 block">{config.consentText}</span>}
        {CONSENT_TEXT.processingLead}{' '}
        <a href="/privacy" className="font-medium text-brand-400 underline" target="_blank" rel="noopener">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  )
}

const networkErrorMessage =
  'Sorry, we could not send your request. Please try again, or contact us by phone or WhatsApp.'

/** Uses formConfig.thankYouRoute when set (same-origin only), else the API's redirect. */
function thankYouTarget(route: string | undefined, apiRedirect: string, leadId: string, campaignId: string) {
  if (route && typeof window !== 'undefined') {
    try {
      const u = new URL(route, window.location.origin)
      if (u.origin === window.location.origin) {
        u.searchParams.set('lid', leadId)
        u.searchParams.set('cid', campaignId)
        // Keep the signed download token the API issued for pages with an Offer.
        const dl = new URL(apiRedirect, window.location.origin).searchParams.get('dl')
        if (dl) u.searchParams.set('dl', dl)
        return `${u.pathname}${u.search}`
      }
    } catch {
      /* fall through */
    }
  }
  return apiRedirect
}

function Field({
  field: f,
  register,
  error,
}: {
  field: CmsFormField
  register: ReturnType<typeof useForm<Values>>['register']
  error?: string
}) {
  const id = `lpf-${f.name}`
  const rules = {
    validate: (v: string | boolean) => {
      if (f.type === 'checkbox') return !f.required || v === true || 'This field is required'
      const s = typeof v === 'string' ? v.trim() : ''
      if (f.required && !s) return `Please enter your ${f.label.replace(/\s*\(.*\)$/, '').toLowerCase()}`
      if (s && f.type === 'email' && !EMAIL_RE.test(s)) return 'Please enter a valid email address'
      if (s && f.type === 'tel' && !TEL_RE.test(s)) return 'Please enter a valid phone number, including country code'
      if (s.length > 2000) return 'Please shorten this answer'
      return true
    },
  }

  if (f.type === 'hidden') {
    return <input type="hidden" {...register(f.name)} />
  }

  const wrap = cn(f.width === 'half' ? 'sm:col-span-1' : 'sm:col-span-2')
  const border = error ? 'border-red-500' : 'border-slate-300'
  const describedBy = error ? `${id}-err` : undefined
  const label = (
    <>
      {f.label}
      {f.required && <span className="text-red-400"> *</span>}
    </>
  )

  if (f.type === 'checkbox') {
    return (
      <div className={wrap}>
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#E11D2A]"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
            {...register(f.name, rules)}
          />
          <span>{label}</span>
        </label>
        {error && <p id={`${id}-err`} className="mt-1 text-xs text-red-400">{error}</p>}
      </div>
    )
  }

  return (
    <div className={wrap}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </label>
      {f.type === 'select' ? (
        <select
          id={id}
          className={cn(inputCls, border)}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          autoComplete={f.autoComplete}
          {...register(f.name, rules)}
        >
          <option value="">{f.placeholder ?? 'Please select'}</option>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === 'textarea' ? (
        <textarea
          id={id}
          rows={3}
          className={cn(inputCls, border, 'resize-y')}
          placeholder={f.placeholder}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          {...register(f.name, rules)}
        />
      ) : (
        <input
          id={id}
          type={f.type}
          className={cn(inputCls, border)}
          placeholder={f.placeholder}
          autoComplete={f.autoComplete}
          inputMode={f.type === 'tel' ? 'tel' : f.type === 'email' ? 'email' : undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          {...register(f.name, rules)}
        />
      )}
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}
