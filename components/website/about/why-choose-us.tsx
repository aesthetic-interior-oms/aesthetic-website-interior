import Image from "next/image"
import { Award, Clock, Compass, Handshake, Leaf, Star } from "lucide-react"
import { notoSerifBengali } from "@/lib/fonts"

const reasons = [
  {
    icon: Compass,
    iconBg: "bg-[#f5efe0]",
    iconColor: "text-[#a57c00]",
    title: "Expert Design Team",
    description:
      "অভিজ্ঞ আর্কিটেক্ট ও ইন্টেরিয়র ডিজাইনারদের সমন্বয়ে গঠিত টিম, যারা প্রতিটি স্পেসে আনে modern contemporary নিখুঁততা।",
  },
  {
    icon: Handshake,
    iconBg: "bg-[#e9efec]",
    iconColor: "text-[#1a3a2f]",
    title: "Client Partnership",
    description:
      "আপনার চাহিদা, লাইফস্টাইল ও ভিশনকে সর্বোচ্চ গুরুত্ব দিয়ে প্রতিটি ডিজাইন পরিকল্পনা করা হয়।",
  },
  {
    icon: Leaf,
    iconBg: "bg-[#e8f5ee]",
    iconColor: "text-[#1a5c3a]",
    title: "Sustainable & Quality Craft",
    description:
      "টেকসই, eco-conscious ও প্রিমিয়াম মেটেরিয়াল ব্যবহার করে দীর্ঘস্থায়ী এবং নান্দনিক পরিবেশ নিশ্চিত করি।",
  },
  {
    icon: Clock,
    iconBg: "bg-[#eef2f8]",
    iconColor: "text-[#2c4c7e]",
    title: "On-Time Delivery",
    description:
      "সুনির্দিষ্ট প্রজেক্ট ম্যানেজমেন্টের মাধ্যমে নির্ধারিত সময় ও বাজেটের মধ্যেই সম্পূর্ণ কাজ হস্তান্তর করা হয়।",
  },
]

const trustAvatars = [
  { src: "/user/User1.jpg", alt: "Client & studio partner 1" },
  { src: "/user/User2.jpg", alt: "Client & studio partner 2" },
  { src: "/user/User3.jpg", alt: "Client & studio partner 3" },
  { src: "/user/User4.jpg", alt: "Client & studio partner 4" },
]

export function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-choose-us-heading"
      className="relative overflow-hidden bg-[#faf9f6] py-20 sm:py-24"
    >
      {/* Subtle architectural grid on the right half */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[54%]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(26, 58, 47, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(26, 58, 47, 0.045) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
          maskImage: "linear-gradient(to left, black 65%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to left, black 65%, transparent 100%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          {/* Left Column: 3-Image Collage + Floating Stat Badge */}
          <div className="relative mx-auto w-full max-w-[540px] lg:max-w-none">
            {/* Soft rounded backing frame */}
            <div
              aria-hidden="true"
              className="absolute -left-4 -top-4 h-[78%] w-[64%] rounded-3xl bg-[#ebe6da]/75"
            />

            <div className="relative grid grid-cols-12 gap-3.5 sm:gap-4">
              {/* Primary large image */}
              <div className="relative col-span-7 aspect-[4/5] overflow-hidden rounded-2xl bg-[#e9e6dd] shadow-md">
                <Image
                  src="/luxury-modern-living-room.png"
                  alt="Modern contemporary living room designed by Aesthetic Interior Studio"
                  fill
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              </div>

              {/* Right stacked two smaller images */}
              <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                <div className="relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#e9e6dd] shadow-md">
                  <Image
                    src="/modern-minimalist-living-room-interior-design-with.jpg"
                    alt="Minimalist residential interior detail in Dhaka"
                    fill
                    sizes="(max-width: 1024px) 38vw, 18vw"
                    className="object-cover object-center transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#e9e6dd] shadow-md">
                  <Image
                    src="/modern-commercial-office-interior.jpg"
                    alt="Modern commercial office interior by Aesthetic Interior Studio"
                    fill
                    sizes="(max-width: 1024px) 38vw, 18vw"
                    className="object-cover object-center transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </div>
            </div>

            {/* Floating Stat Card */}
            <div className="relative z-10 ml-auto -mt-10 mr-2 sm:mr-6 w-fit max-w-[260px] rounded-2xl border border-[#e7e3d9] bg-white px-5 py-4 shadow-[0_18px_40px_-14px_rgba(26,58,47,0.18)]">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#a57c00]/15 text-[#a57c00]">
                  <Award className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-serif text-2xl sm:text-3xl font-medium leading-none text-[#1a3a2f]">
                    150+
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#4a4a4a]">
                    Projects Delivered
                  </p>
                  <p className={`${notoSerifBengali.className} text-[11px] text-[#6a6a6a]`}>
                    সফল প্রজেক্ট সম্পন্ন
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Header + 2x2 Feature Grid + Trust Row */}
          <div className="flex flex-col">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#a57c00]" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a57c00]">
                Why Choose Us · কেন আমরাই সেরা
              </span>
            </div>

            <h2
              id="why-choose-us-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-light leading-[1.15] text-[#1a3a2f] text-balance"
            >
              We Create Spaces Where{" "}
              <span className="text-[#a57c00]">Dreams</span> Come to Life
            </h2>

            <p className="mt-4 text-[#4a4a4a] leading-relaxed text-pretty max-w-xl">
              From modern residences to corporate workplaces across Dhaka,{" "}
              <span className={notoSerifBengali.className}>
                আমাদের প্রতিটি ডিজাইনে থাকে শৈল্পিক চিন্তা, কার্যকর পরিকল্পনা ও নিখুঁত বাস্তবায়নের প্রতিশ্রুতি।
              </span>
            </p>

            {/* 2x2 Feature Cards */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reasons.map((item) => (
                <article
                  key={item.title}
                  className="group rounded-2xl border border-[#e7e3d9] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#a57c00]/40 hover:shadow-md"
                >
                  <div
                    className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor} transition-transform duration-300 group-hover:scale-105`}
                  >
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[#1a3a2f]">
                    {item.title}
                  </h3>
                  <p
                    className={`${notoSerifBengali.className} mt-2 text-sm leading-relaxed text-[#5c5c5c]`}
                  >
                    {item.description}
                  </p>
                </article>
              ))}
            </div>

            {/* Bottom Trust Bar */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#e7e3d9] pt-6">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {trustAvatars.map((avatar) => (
                    <div
                      key={avatar.src}
                      className="relative h-9 w-9 overflow-hidden rounded-full border-2 border-[#faf9f6] bg-[#e9e6dd] ring-1 ring-[#e7e3d9]"
                    >
                      <Image
                        src={avatar.src}
                        alt={avatar.alt}
                        fill
                        sizes="36px"
                        className="object-cover object-top"
                      />
                    </div>
                  ))}
                </div>
                <span className="text-sm text-[#4a4a4a]">
                  <strong className="font-semibold text-[#1a3a2f]">120+</strong> Happy Clients
                </span>
              </div>

              <div className="hidden h-4 w-px bg-[#dcd7ca] sm:block" aria-hidden="true" />

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 text-[#d4a017]" aria-label="4.9 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <span className="text-sm text-[#4a4a4a]">
                  <strong className="font-semibold text-[#1a3a2f]">4.9/5</strong> Rating
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
