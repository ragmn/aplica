import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { caseStudies } from '@/data/caseStudies'
import { JsonLd } from '@/components/common/JsonLd'
import { breadcrumbSchema, articleSchema } from '@/lib/schema'
import { company } from '@/data/company'
import { coreServices } from '@/data/services'
import { PRIMARY_CTA } from '@/data/navigation'
import { ConversionBlock } from '@/components/sections/ConversionBlock'
import type { ClientCountry } from '@/types'

const countryFlag: Record<ClientCountry, string> = {
  UAE: '🇦🇪',
  KSA: '🇸🇦',
  Qatar: '🇶🇦',
  Oman: '🇴🇲',
  Kuwait: '🇰🇼',
  Bahrain: '🇧🇭',
  India: '🇮🇳',
}

/** The core service a case study proves (for solution ↔ case-study internal links). */
function relatedService(slug: string) {
  return coreServices.find((s) => s.caseStudySlugs.includes(slug))
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return caseStudies.map((cs) => ({ slug: cs.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const cs = caseStudies.find((c) => c.slug === slug)
  if (!cs) return {}
  const description = cs.metaDescription ?? cs.challenge
  return {
    title: `${cs.client} – Case Study`,
    description,
    alternates: { canonical: `/case-studies/${slug}` },
    openGraph: {
      type: 'article',
      locale: 'en_AE',
      siteName: company.brand,
      title: cs.title,
      description,
      url: `/case-studies/${slug}`,
      images: [{ url: cs.image, alt: `${cs.client}: ${cs.industry} case study` }],
    },
  }
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params
  const cs = caseStudies.find((c) => c.slug === slug)
  if (!cs) notFound()
  const service = relatedService(cs.slug)

  return (
    <>
      <JsonLd
        data={articleSchema({
          title: cs.title,
          description: cs.metaDescription ?? cs.challenge,
          url: `/case-studies/${slug}`,
          publishedAt: '2026-12-08', // OWNER-CONFIRM: real publication dates per case study
          image: cs.image,
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Home', href: '/' },
          { name: 'Case Studies', href: '/case-studies' },
          { name: cs.client, href: `/case-studies/${slug}` },
        ])}
      />

      {/* Hero image */}
      <section className="palette-fixed relative h-[60vh] min-h-[400px] overflow-hidden">
        <Image
          src={cs.image}
          alt={`${cs.client}: ${cs.industry} case study`}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/60 to-transparent" />
        <div className="container-xl absolute inset-0 flex flex-col justify-end pb-12 pt-32">
          <Link
            href="/case-studies"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            All case studies
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <span className="rounded-full bg-brand-600/80 px-3 py-1 text-xs font-medium text-white">
              {cs.industry}
            </span>
            <span className="rounded-full border border-white/20 px-3 py-1 text-xs text-slate-300">
              <span aria-hidden>{countryFlag[cs.country]}</span> {cs.country}
            </span>
          </div>
          <p className="text-sm font-semibold text-brand-400 mb-2">{cs.client}</p>
          <h1 className="font-display text-display-sm text-white md:text-4xl max-w-3xl">
            {cs.title}
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding bg-surface">
        <div className="container-xl">
          <div className="grid gap-12 lg:grid-cols-3">
            {/* Main */}
            <div className="lg:col-span-2 space-y-10">
              <div>
                <h2 className="mb-4 text-lg font-bold text-slate-900">The Challenge</h2>
                <p className="text-slate-600 leading-relaxed">{cs.challenge}</p>
              </div>
              <div>
                <h2 className="mb-4 text-lg font-bold text-slate-900">Our Solution</h2>
                <p className="text-slate-600 leading-relaxed">{cs.solution}</p>
              </div>
              <div>
                <h2 className="mb-4 text-lg font-bold text-slate-900">The Results</h2>
                <p className="text-slate-600 leading-relaxed">{cs.results}</p>
              </div>

              {/* Testimonial */}
              {cs.testimonial && (
                <figure
                  className="rounded-2xl p-8"
                  style={{ background: 'rgb(var(--surface-alt))', boxShadow: 'inset 0 0 0 1px rgba(225,29,42,0.10)' }}
                >
                  <p className="text-lg italic leading-relaxed text-slate-700">
                    &ldquo;{cs.testimonial.quote}&rdquo;
                  </p>
                  <figcaption className="mt-4">
                    <p className="text-sm font-bold text-slate-900">{cs.testimonial.author}</p>
                    <p className="text-xs text-slate-500">{cs.testimonial.role}</p>
                  </figcaption>
                </figure>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              {/* Metrics */}
              <div
                className="rounded-2xl p-6"
                style={{ background: 'rgb(var(--surface-alt))', boxShadow: 'inset 0 0 0 1px rgba(225,29,42,0.10)' }}
              >
                <h3 className="mb-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Key Outcomes
                </h3>
                <div className="space-y-5">
                  {cs.metrics.map((m) => (
                    <div key={m.label}>
                      <p
                        className="font-display font-extrabold text-slate-900"
                        style={{ fontSize: '2rem', lineHeight: 1, letterSpacing: '-0.03em' }}
                      >
                        {m.value}{m.suffix}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{m.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div
                className="rounded-2xl p-6"
                style={{ background: 'rgb(var(--surface-alt))', boxShadow: 'inset 0 0 0 1px rgba(225,29,42,0.10)' }}
              >
                <h3 className="mb-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Technologies and Services
                </h3>
                <div className="flex flex-wrap gap-2">
                  {cs.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full px-3 py-1 text-xs font-medium text-slate-600"
                      style={{ background: 'rgb(var(--tint))' }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div
                className="rounded-2xl p-6"
                style={{ background: 'linear-gradient(135deg, rgb(var(--tint)) 0%, rgb(var(--tint-strong)) 100%)', boxShadow: 'inset 0 0 0 1px rgba(225,29,42,0.15)' }}
              >
                <p className="mb-3 text-sm font-bold text-slate-900">
                  Want results like these?
                </p>
                <Link
                  href={PRIMARY_CTA.href}
                  className="btn-primary w-full justify-center text-sm"
                  data-cta="case_study_sidebar_primary"
                >
                  {PRIMARY_CTA.label}
                </Link>
                {service && (
                  <Link
                    href={`/solutions#${service.id}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline"
                    data-cta="case_study_sidebar_service"
                  >
                    About our {service.name} service
                    <ArrowRight size={13} aria-hidden />
                  </Link>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ConversionBlock
        location="case_study"
        heading="Planning a similar project?"
        intro="Tell us about your business and we will share how we would approach it, with references from your market."
        office={cs.country === 'India' ? 'india' : 'uae'}
      />
    </>
  )
}
