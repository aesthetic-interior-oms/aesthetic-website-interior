"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion, useInView } from "framer-motion"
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
      "আপনার চাহিদা, Lifestyle ও Vision কে সর্বোচ্চ গুরুত্ব দিয়ে প্রতিটি design পরিকল্পনা করা হয়।",
  },
  {
    icon: Leaf,
    iconBg: "bg-[#e8f5ee]",
    iconColor: "text-[#1a5c3a]",
    title: "Sustainable & Quality Craft",
    description:
      "টেকসই, eco-conscious ও প্রিমিয়াম material ব্যবহার করে দীর্ঘস্থায়ী এবং নান্দনিক পরিবেশ নিশ্চিত করি।",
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

const trustAvatarPool = [
  { src: "/user/User1.jpg", alt: "Happy client 1" },
  { src: "/user/User2.jpg", alt: "Happy client 2" },
  { src: "/user/User3.jpg", alt: "Happy client 3" },
  { src: "/user/User4.jpg", alt: "Happy client 4" },
  { src: "/user/User5.jpeg", alt: "Happy client 5" },
  { src: "/user/User6.jpeg", alt: "Happy client 6" },
  { src: "/user/User7.jpeg", alt: "Happy client 7" },
]

const GRID_VERTICAL_LINES = Array.from({ length: 13 }, (_, i) => i * 60)
const GRID_HORIZONTAL_LINES = Array.from({ length: 13 }, (_, i) => i * 60)

function AnimatedCounter({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.5 })
  const [count, setCount] = useState(target)

  useEffect(() => {
    if (!isInView) return
    let frameId = 0
    const duration = 1100
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - elapsed, 3)
      setCount(Math.round(eased * target))
      if (elapsed < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }
    setCount(0)
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [isInView, target])

  return <span ref={ref}>{count}+</span>
}

function SelfDrawingArchitecturalGrid({ active }: { active: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[58%]"
      style={{
        maskImage: "linear-gradient(to left, black 70%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to left, black 70%, transparent 100%)",
      }}
    >
      <svg
        viewBox="0 0 720 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        {GRID_VERTICAL_LINES.map((x, idx) => {
          const delay = ((idx / GRID_VERTICAL_LINES.length) * 2.6).toFixed(2)
          return (
            <path
              key={`v-${x}`}
              d={`M ${x} 0 V 720`}
              pathLength={1}
              stroke="#1a3a2f"
              strokeOpacity="0.18"
              strokeWidth="1"
              style={{
                strokeDasharray: 1,
                strokeDashoffset: active ? 0 : 1,
                transition: `stroke-dashoffset 2.4s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`,
              }}
            />
          )
        })}

        {GRID_HORIZONTAL_LINES.map((y, idx) => {
          const delay = (0.3 + (idx / GRID_HORIZONTAL_LINES.length) * 2.5).toFixed(2)
          return (
            <path
              key={`h-${y}`}
              d={`M 0 ${y} H 720`}
              pathLength={1}
              stroke="#1a3a2f"
              strokeOpacity="0.18"
              strokeWidth="1"
              style={{
                strokeDasharray: 1,
                strokeDashoffset: active ? 0 : 1,
                transition: `stroke-dashoffset 2.2s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`,
              }}
            />
          )
        })}
      </svg>
    </div>
  )
}

function RotatingClientAvatars() {
  const [startIndex, setStartIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStartIndex((prev) => (prev + 1) % trustAvatarPool.length)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const visibleAvatars = Array.from({ length: 4 }, (_, offset) => {
    const idx = (startIndex + offset) % trustAvatarPool.length
    return trustAvatarPool[idx]
  })

  return (
    <div className="flex -space-x-2.5 min-w-[112px]">
      <AnimatePresence mode="popLayout" initial={false}>
        {visibleAvatars.map((avatar) => (
          <motion.div
            key={avatar.src}
            layout
            initial={{ opacity: 0, scale: 0.55, x: 10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.55, x: -10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="relative h-9 w-9 overflow-hidden rounded-full border-2 border-[#faf9f6] bg-[#e9e6dd] ring-1 ring-[#e7e3d9]"
          >
            <Image
              src={avatar.src}
              alt={avatar.alt}
              fill
              sizes="36px"
              className="object-cover object-top"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement>(null)
  const isSectionInView = useInView(sectionRef, { once: true, amount: 0.1 })

  return (
    <section
      ref={sectionRef}
      id="why-choose-us"
      aria-labelledby="why-choose-us-heading"
      className="relative overflow-hidden bg-[#faf9f6] py-20 lg:py-28"
    >
      {/* Self-drawing architectural grid (completes in 5s) */}
      <SelfDrawingArchitecturalGrid active={isSectionInView} />

      {/* Ambient warm glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-[#a57c00]/6 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Home-Page-Style Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14 lg:mb-16"
        >
          <p className="text-sm uppercase tracking-widest text-[#a57c00] font-medium mb-4">
            Why Choose Us
          </p>
          <h2
            id="why-choose-us-heading"
            className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#0d3d3d] font-light mb-5 text-balance"
          >
            We Create Spaces Where <span className="italic text-[#a57c00]">Dreams</span> Come to Life
          </h2>
          <p className="text-base sm:text-lg text-[#4a4a4a] max-w-2xl mx-auto leading-relaxed text-pretty">
            From modern residences to corporate workplaces across Dhaka,{" "}
            <span className={notoSerifBengali.className}>
              আমাদের প্রতিটি design-এ থাকে শৈল্পিক চিন্তা, কার্যকর পরিকল্পনা ও নিখুঁত বাস্তবায়নের প্রতিশ্রুতি।
            </span>
          </p>
        </motion.div>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          {/* Left Column: Dynamic 3-Image Collage + Scaling Stat Badge */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="relative mx-auto w-full max-w-[540px] lg:max-w-none"
          >
            {/* Soft rounded backing frame */}
            <div
              aria-hidden="true"
              className="absolute -left-4 -top-4 h-[78%] w-[64%] rounded-3xl bg-[#ebe6da]/80"
            />

            <div className="relative grid grid-cols-12 gap-3.5 sm:gap-4">
              {/* Primary large image */}
              <div className="group relative col-span-7 aspect-[4/5] overflow-hidden rounded-2xl bg-[#e9e6dd] shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                <Image
                  src="/luxury-modern-living-room.png"
                  alt="Modern contemporary living room designed by Aesthetic Interior Studio"
                  fill
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d3d3d]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="pointer-events-none absolute bottom-3 left-3 translate-y-2 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#0d3d3d] opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  Luxury Living
                </span>
              </div>

              {/* Right stacked two smaller images */}
              <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                <div className="group relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#e9e6dd] shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                  <Image
                    src="/modern-minimalist-living-room-interior-design-with.jpg"
                    alt="Minimalist residential interior detail in Dhaka"
                    fill
                    sizes="(max-width: 1024px) 38vw, 18vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d3d3d]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 translate-y-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-[#0d3d3d] opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    Residential
                  </span>
                </div>

                <div className="group relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#e9e6dd] shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                  <Image
                    src="/modern-commercial-office-interior.jpg"
                    alt="Modern commercial office interior by Aesthetic Interior Studio"
                    fill
                    sizes="(max-width: 1024px) 38vw, 18vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d3d3d]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 translate-y-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-[#0d3d3d] opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    Commercial
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Stat Card with continuous scale in/out animation */}
            <motion.div
              animate={{ scale: [1, 1.055, 1] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 ml-auto -mt-10 mr-2 sm:mr-6 w-fit max-w-[270px] rounded-2xl border border-[#e7e3d9] bg-white px-5 py-4 shadow-[0_18px_40px_-14px_rgba(26,58,47,0.2)] transition-shadow hover:border-[#a57c00]/50 hover:shadow-[0_22px_45px_-12px_rgba(165,124,0,0.25)]"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#a57c00]/15 text-[#a57c00]">
                  <Award className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-serif text-2xl sm:text-3xl font-medium leading-none text-[#0d3d3d]">
                    <AnimatedCounter target={600} />
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#4a4a4a]">
                    Projects Handed Over
                  </p>
                  <p className={`${notoSerifBengali.className} text-[11px] text-[#6a6a6a]`}>
                    সফল প্রজেক্ট সম্পন্ন
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: 2x2 Feature Grid + Trust Row */}
          <div className="flex flex-col">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {reasons.map((item, index) => (
                <motion.article
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="group relative overflow-hidden rounded-2xl border-2 border-[#e7e3d9] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#a57c00] hover:shadow-[0_20px_40px_-15px_rgba(165,124,0,0.22)]"
                >
                  {/* Animated gold top accent line on hover */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-0.5 w-0 bg-[#a57c00] transition-all duration-500 group-hover:w-full"
                  />

                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor} transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-[#a57c00] group-hover:text-white`}
                  >
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-[#0d3d3d] transition-colors duration-300 group-hover:text-[#a57c00]">
                    {item.title}
                  </h3>
                  <p
                    className={`${notoSerifBengali.className} mt-2.5 text-sm leading-relaxed text-[#5c5c5c] transition-colors duration-300 group-hover:text-[#333333]`}
                  >
                    {item.description}
                  </p>
                </motion.article>
              ))}
            </div>

            {/* Bottom Trust Bar */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#e7e3d9] pt-6"
            >
              <div className="flex items-center gap-3">
                <RotatingClientAvatars />
                <span className="text-sm text-[#4a4a4a]">
                  <strong className="font-semibold text-[#0d3d3d]">120+</strong> Happy Clients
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
                  <strong className="font-semibold text-[#0d3d3d]">4.9/5</strong> Rating
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
