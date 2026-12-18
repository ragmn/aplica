'use client'

import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react'
import { testimonials } from '@/data/testimonials'

/**
 * Client testimonials (#testimonials): one large quote at a time with
 * prev/next controls. Quotes come from data/testimonials.ts only.
 */
export function TestimonialsSection() {
  const [idx, setIdx] = useState(0)
  const reduced = useReducedMotion()
  const count = testimonials.length
  const prev = () => setIdx((i) => (i - 1 + count) % count)
  const next = () => setIdx((i) => (i + 1) % count)
  const t = testimonials[idx]

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-[#080809] pb-20 md:pb-28 lg:pb-32"
      aria-labelledby="testimonials-heading"
    >
      <div className="container-xl">
        <div
          className="relative overflow-hidden rounded-[2rem] p-8 ring-1 ring-white/[0.08] md:p-14"
          style={{
            background:
              'radial-gradient(ellipse 70% 80% at 100% 0%, rgba(225,29,42,0.22), transparent 60%), linear-gradient(180deg, #111114, #0b0b0d)',
          }}
        >
          <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
            <div className="lg:max-w-xs">
              <span className="eyebrow">Client voices</span>
              <h2 id="testimonials-heading" className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white">
                What clients say after go-live
              </h2>
              <div className="mt-8 flex items-center gap-3" aria-label="Testimonial navigation">
                <button
                  onClick={prev}
                  className="flex h-12 w-12 items-center justify-center rounded-full text-white ring-1 ring-white/15 transition-colors hover:bg-brand-600 hover:ring-brand-600"
                  aria-label="Previous testimonial"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  onClick={next}
                  className="flex h-12 w-12 items-center justify-center rounded-full text-white ring-1 ring-white/15 transition-colors hover:bg-brand-600 hover:ring-brand-600"
                  aria-label="Next testimonial"
                >
                  <ArrowRight size={18} />
                </button>
                <span className="ml-2 font-display text-sm font-semibold tabular-nums text-white/40">
                  {String(idx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
              </div>
            </div>

            <div className="relative min-h-[16rem] flex-1" aria-live="polite">
              <Quote
                size={44}
                strokeWidth={1.5}
                className="mb-5 rotate-180 fill-brand-600/40 text-brand-500/70"
                aria-hidden
              />
              {/* initial={false}: first quote renders fully visible on server and client alike (no hydration mismatch) */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={t.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: reduced ? 0 : 0.35 }}
                  className="relative"
                >
                  <blockquote>
                    <p className="font-display text-xl font-medium leading-relaxed text-white/90 md:text-2xl">
                      {t.quote}
                    </p>
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-800 text-sm font-bold text-white"
                      aria-hidden
                    >
                      {t.author.charAt(0)}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-white">{t.author}</span>
                      <span className="block text-sm text-white/50">
                        {t.role} · {t.company}
                        {t.country ? ` · ${t.country}` : ''}
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
