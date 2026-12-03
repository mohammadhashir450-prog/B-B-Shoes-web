'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useHomeSectionImages } from '@/hooks/useHomeSections'

export default function ShoeShowcase() {
  const images = useHomeSectionImages('shoe-showcase-slideshow')
  const [index, setIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  // Guard index whenever the admin-set image list changes size
  useEffect(() => {
    if (!images.length) { setIndex(0); return }
    setIndex((prev) => (prev >= images.length ? 0 : prev))
  }, [images.length])

  // Auto-advance when there's more than one image
  useEffect(() => {
    if (images.length <= 1 || shouldReduceMotion) return
    const t = window.setInterval(() => setIndex((prev) => (prev + 1) % images.length), 4500)
    return () => window.clearInterval(t)
  }, [images.length, shouldReduceMotion])

  // Nothing configured yet by the admin — stay invisible rather than show a broken/empty section
  if (images.length === 0) return null

  const current = images[index]

  return (
    <section className="bb-showcase relative overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[52%] h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4af37]/[0.12] blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1100px] px-5 text-center sm:px-8">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.5em] text-[#e2bd52]">Showcase</p>
        <h2 className="!text-[#f8f2e4] text-[2.6rem] font-bold leading-[1] tracking-[-0.03em] sm:text-5xl md:text-6xl">
          The <span className="bb-gold-text italic">Showroom</span> Floor.
        </h2>

        <div className="relative mx-auto mt-10 w-full max-w-[560px]">
          <div className="relative w-full overflow-hidden rounded-[32px] border border-[#d4af37]/25 bg-[#0b0c12] shadow-[0_0_90px_rgba(212,175,55,0.18)]" style={{ aspectRatio: '4 / 3' }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${current}-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
                className="absolute inset-0"
              >
                <Image
                  src={current}
                  alt={`Shoe showcase image ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 92vw, 560px"
                  quality={95}
                  unoptimized={current.includes('cloudinary')}
                  className="object-contain p-6"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {images.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? 'w-7 bg-[#d4af37]' : 'w-1.5 bg-[#d4af37]/30 hover:bg-[#d4af37]/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
