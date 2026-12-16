import { differentiators } from '@/data/services'
import { implementationSteps } from '@/data/content'
import { stats } from '@/data/company'
import { Reveal } from '@/components/common/Reveal'

/**
 * Why Aplica (#why): the three differentiators from the owner meeting
 * (in-house experts, end-to-end, demand-fit consulting) and the delivery
 * method in four steps. Claims stay within data/company.ts.
 */
export function WhyAplicaSection() {
  return (
    <section
      id="why"
      className="section-padding relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 60% 50% at 0% 0%, rgba(225,29,42,0.14), transparent 60%), #0b0b0d',
      }}
      aria-labelledby="why-heading"
    >
      <div className="hairline absolute inset-x-0 top-0 h-px" aria-hidden />
      <div className="container-xl">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <span className="eyebrow">Why Aplica</span>
            <h2 id="why-heading" className="display-lg mt-5 text-white">
              The people who scope it <span className="gradient-text-red">are the people who deliver it</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/55">
              {stats.consultants} consultants and developers on our own payroll, across Dubai and Bengaluru, with{' '}
              {stats.yearsExperience}+ years on Microsoft Dynamics.
            </p>
          </div>

          <ol className="space-y-4">
            {differentiators.map((d, i) => (
              <Reveal as="li" key={d.title} delay={i * 0.08}>
                <div className="card-dark spotlight flex gap-6 p-7 md:p-8">
                  <span className="font-display text-4xl font-extrabold leading-none text-brand-600/80">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{d.title}</h3>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/55">{d.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* How we work together */}
        <div className="mt-24">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/40">How we work together</p>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-3xl bg-white/[0.07] ring-1 ring-white/[0.07] md:grid-cols-2 lg:grid-cols-4">
            {implementationSteps.slice(0, 4).map((step, i) => (
              <Reveal as="li" key={step.number} delay={i * 0.06} className="bg-[#0b0b0d]">
                <div className="group relative h-full p-7 transition-colors hover:bg-white/[0.02]">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ring-1 ring-brand-500/50 transition-colors group-hover:bg-brand-600">
                      {step.number}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-r from-brand-600/50 to-transparent" aria-hidden />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/50">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
