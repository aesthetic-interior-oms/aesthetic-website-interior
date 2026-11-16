import { ArrowUpRight, Building2, Home, Ruler, Wrench } from "lucide-react"

const services = [
  {
    number: "01",
    icon: Home,
    title: "Residential interiors",
    description:
      "Homes planned around the way you live, with considered layouts, materials, lighting, and custom details.",
    details: ["Space planning", "Custom furniture", "Turnkey execution"],
  },
  {
    number: "02",
    icon: Building2,
    title: "Commercial spaces",
    description:
      "Workplaces and hospitality spaces that express your brand while supporting the people who use them.",
    details: ["Office interiors", "Retail and hospitality", "Workplace planning"],
  },
  {
    number: "03",
    icon: Wrench,
    title: "Renovation & fit-out",
    description:
      "A clear path from existing space to finished interior, with design and execution coordinated by one team.",
    details: ["Interior renovation", "Material coordination", "On-site delivery"],
  },
]

export function WhatWeDo() {
  return (
    <section className="overflow-hidden bg-[#1a3a2f] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/15 pb-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <span className="mb-4 inline-block text-sm font-medium uppercase tracking-[0.2em] text-[#c5a34a]">
              What we do
            </span>
            <h2 className="font-serif text-3xl font-light leading-tight text-white sm:text-4xl lg:text-5xl">
              Thoughtful spaces, <span className="text-[#c5a34a]">made real.</span>
            </h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-white/70 lg:justify-self-end">
            From the first measured plan to the finishing details, our design and execution teams work together to make
            every space useful, distinctive, and built to last.
          </p>
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 md:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.number}
              className="group flex min-h-[350px] flex-col bg-[#1a3a2f] p-7 transition-colors duration-300 hover:bg-[#224638] sm:p-8"
            >
              <div className="flex items-start justify-between">
                <span className="font-serif text-sm tracking-[0.18em] text-[#c5a34a]">{service.number}</span>
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#c5a34a]/50 text-[#c5a34a] transition-colors group-hover:bg-[#c5a34a] group-hover:text-[#1a3a2f]">
                  <service.icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
                </div>
              </div>
              <div className="mt-12">
                <h3 className="font-serif text-2xl font-light text-white sm:text-[1.7rem]">{service.title}</h3>
                <p className="mt-4 text-sm leading-6 text-white/70">{service.description}</p>
              </div>
              <ul className="mt-auto flex flex-wrap gap-2 pt-8" aria-label={`${service.title} services`}>
                {service.details.map((detail) => (
                  <li key={detail} className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-white/75">
                    {detail}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-xs uppercase tracking-[0.14em] text-[#c5a34a]">
                <span>Design to delivery</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-white/45">
          <Ruler aria-hidden="true" className="h-4 w-4 text-[#c5a34a]" />
          <span>Residential · Commercial · Renovation</span>
        </div>
      </div>
    </section>
  )
}
