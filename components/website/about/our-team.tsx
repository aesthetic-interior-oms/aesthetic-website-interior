import Image from 'next/image'
import { getWebsiteTeamMembers } from '@/lib/website-team'

export async function OurTeam() {
  const teamMembers = await getWebsiteTeamMembers()

  return (
    <section className="py-24 bg-[#f5f4f0]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block text-[#a57c00] text-sm tracking-[0.2em] uppercase font-medium mb-4">
            Meet The Experts
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-light text-[#1a3a2f] mb-6 text-balance">
            Our Team
          </h2>
          <p className="text-[#4a4a4a] max-w-2xl mx-auto leading-relaxed text-pretty">
            A passionate team of designers, architects, and project managers dedicated to bringing your vision to
            life.
          </p>
        </div>

        {teamMembers.length > 0 ? (
          <div className="space-y-8 lg:space-y-10">
            {teamMembers.map((member, index) => {
              const isEven = index % 2 === 0

              return (
                <article key={member.id} className="rounded-2xl transition-all duration-500 p-5 sm:p-7 lg:p-8">
                  <div
                    className={`flex flex-col gap-6 lg:gap-10 items-center ${
                      isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
                    }`}
                  >
                    <div className="w-full lg:w-[28%]">
                      <div className="relative overflow-hidden rounded-2xl aspect-[3/4] bg-[#e9e6dd]">
                        <Image
                          src={member.image}
                          alt={`${member.name}, ${member.role} at Aesthetic Interior Studio`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 38vw"
                          loading="lazy"
                          className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                        />
                      </div>
                    </div>

                    <div className={`w-full lg:w-[72%] ${isEven ? 'lg:text-left' : 'lg:text-right'} text-center`}>
                      <h3 className="text-2xl lg:text-3xl font-serif text-[#1a3a2f]">{member.name}</h3>
                      <p className="mt-2 text-sm text-[#a57c00] font-medium">
                        {member.role}{member.specialty ? ` in ${member.specialty}` : ''}
                      </p>
                      {member.quote && (
                        <p className="mt-5 text-[#4f4f4f] leading-relaxed text-base lg:text-lg">“{member.quote}”</p>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="grid items-center gap-8 rounded-3xl bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#e9e6dd]">
              <Image
                src="/creative-design-team.png"
                alt="Aesthetic Interior Studio's design team collaborating on an interior project"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div>
              <span className="text-sm font-medium uppercase tracking-[0.16em] text-[#a57c00]">One studio, many skills</span>
              <h3 className="mt-3 font-serif text-2xl font-light leading-snug text-[#1a3a2f] sm:text-3xl">
                Designers, architects, and makers working together.
              </h3>
              <p className="mt-5 leading-7 text-[#4a4a4a]">
                Our team brings every project from the first conversation through detailed design and on-site execution,
                keeping the people, materials, and decisions connected along the way.
              </p>
              <div className="mt-7 grid gap-4 border-t border-[#e7e3d9] pt-6 sm:grid-cols-3">
                {['Design', 'Planning', 'Execution'].map((discipline, index) => (
                  <div key={discipline}>
                    <span className="block font-serif text-xl text-[#a57c00]">0{index + 1}</span>
                    <span className="mt-1 block text-sm text-[#4a4a4a]">{discipline}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
