import * as React from "react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Link } from "react-router-dom"
import Autoplay from "embla-carousel-autoplay"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, Zap } from "lucide-react"

const heroSlides = [
  {
    id: 1,
    badge: "NEW RELEASE 2024",
    title: "MACBOOK\nAIR M3",
    description: "Experience the ultimate power. Starting from ₹1,14,900",
    cta: "Order Now",
    link: "/products?search=Macbook",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=1200",
    soldCount: "2.4k sold this week",
    gradientFrom: "from-blue-900/90",
    gradientVia: "via-blue-900/60",
    accentColor: "#4f8ef7",
  },
  {
    id: 2,
    badge: "LIMITED EDITION",
    title: "LUXURY\nTIMEPIECES",
    description: "Timeless elegance for the modern connoisseur. Handcrafted perfection.",
    cta: "Explore Collection",
    link: "/products?category=Fashion",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=1200",
    soldCount: "1.8k sold this week",
    gradientFrom: "from-amber-900/90",
    gradientVia: "via-amber-900/60",
    accentColor: "#f59e0b",
  },
  {
    id: 3,
    badge: "PRECISION AUDIO",
    title: "STUDIO\nSOUND",
    description: "Immerse yourself in pure, unadulterated sound. Professional grade.",
    cta: "Shop Audio",
    link: "/products?category=Electronics",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=1200",
    soldCount: "3.1k sold this week",
    gradientFrom: "from-purple-900/90",
    gradientVia: "via-purple-900/60",
    accentColor: "#a78bfa",
  },
]

// Typewriter hook
function useTypewriter(text: string, speed = 40, trigger = true) {
  const [displayed, setDisplayed] = React.useState("")

  React.useEffect(() => {
    if (!trigger) { setDisplayed(""); return }
    setDisplayed("")
    let i = 0
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1))
        i++
      } else {
        clearInterval(interval)
      }
    }, speed)
    return () => clearInterval(interval)
  }, [text, trigger])

  return displayed
}

export function HeroCarousel() {
  const [api, setApi] = React.useState<any>()
  const [current, setCurrent] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  const slide = heroSlides[current]
  const description = useTypewriter(slide.description, 35, true)

  return (
    <div className="relative w-full rounded-[3rem] overflow-hidden">
      <Carousel
        setApi={setApi}
        plugins={[Autoplay({ delay: 7000, stopOnInteraction: true })]}
        className="w-full"
      >
        <CarouselContent>
          {heroSlides.map((s, index) => (
            <CarouselItem key={s.id} className="relative">
              {/* Full-width background image */}
              <div className="relative w-full h-[90vh] min-h-[600px]">
                {/* Background Image — full cover */}
                <img
                  src={s.image}
                  alt={s.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Gradient overlay — left heavy, fades right — NO HARSH SPLIT */}
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${s.gradientFrom} ${s.gradientVia} to-transparent`}
                />
                {/* Bottom fade */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                {/* Content */}
                <div className="absolute inset-0 flex items-center">
                  <div className="container px-8 md:px-16">
                    <div className="max-w-2xl space-y-6">
                      {/* Badge */}
                      <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={current === index ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-4 py-1.5"
                        style={{ boxShadow: `0 0 20px ${s.accentColor}40` }}
                      >
                        <div className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: s.accentColor }} />
                        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white">
                          {s.badge}
                        </span>
                      </motion.div>

                      {/* Title */}
                      <motion.h1
                        initial={{ opacity: 0, y: 50 }}
                        animate={current === index ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                        transition={{ duration: 0.8, delay: 0.25, type: "spring", bounce: 0.2 }}
                        className="text-5xl md:text-8xl font-black text-white tracking-tighter leading-[0.85] whitespace-pre-line"
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                      >
                        {s.title}
                      </motion.h1>

                      {/* Typewriter description — only for active slide */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={current === index ? { opacity: 1 } : { opacity: 0 }}
                        transition={{ duration: 0.4, delay: 0.5 }}
                        className="min-h-[28px]"
                      >
                        {current === index && (
                          <p className="text-base md:text-xl text-white/70 font-medium max-w-md leading-relaxed">
                            <TypeWriter text={s.description} speed={35} />
                          </p>
                        )}
                      </motion.div>

                      {/* Sold badge */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={current === index ? { opacity: 1, y: 0 } : { opacity: 0 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                        className="inline-flex items-center gap-2 text-sm font-bold text-white/80"
                      >
                        <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/10 rounded-full px-3 py-1">
                          <Zap className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                          <span className="text-[11px] font-black tracking-wide">⚡ {s.soldCount}</span>
                        </div>
                      </motion.div>

                      {/* CTA */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={current === index ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                        transition={{ duration: 0.6, delay: 0.75 }}
                        className="pt-2"
                      >
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                          <Link
                            to={s.link}
                            className="btn-primary inline-flex items-center gap-3 px-8 py-4 group text-sm"
                          >
                            {s.cta}
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-2" />
                          </Link>
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Navigation Dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => api?.scrollTo(i)}
              className={`h-1.5 transition-all duration-500 rounded-full ${current === i ? 'w-12 bg-white shadow-[0_0_10px_rgba(255,255,255,0.6)]' : 'w-2 bg-white/30 hover:bg-white/50'}`}
            />
          ))}
        </div>

        {/* Arrow Controls */}
        <div className="absolute top-1/2 -translate-y-1/2 left-6 hidden md:flex">
          <CarouselPrevious className="relative translate-y-0 h-12 w-12 bg-white/10 backdrop-blur-md text-white border-white/10 hover:bg-white/20 hover:border-white/20" />
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 right-6 hidden md:flex">
          <CarouselNext className="relative translate-y-0 h-12 w-12 bg-white/10 backdrop-blur-md text-white border-white/10 hover:bg-white/20 hover:border-white/20" />
        </div>
      </Carousel>
    </div>
  )
}

// Self-contained typewriter component
function TypeWriter({ text, speed = 40 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = React.useState("")

  React.useEffect(() => {
    setDisplayed("")
    let i = 0
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1))
        i++
      } else {
        clearInterval(interval)
      }
    }, speed)
    return () => clearInterval(interval)
  }, [text])

  return (
    <span>
      {displayed}
      <span className="inline-block w-0.5 h-5 bg-[var(--accent-blue)] ml-0.5 animate-pulse align-middle" />
    </span>
  )
}
