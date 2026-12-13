"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

const SLIDE_DURATION_MS = 7800;

interface HeroSlide {
  id: string;
  layout: "fullbleed" | "split-green" | "split-cherry";
  eyebrow: string;
  headlinePrefix: string;
  headlineItalic: string;
  subcopy: string;
  ctaLabel: string;
  ctaHref: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: "christmas-era",
    layout: "fullbleed",
    eyebrow: "THE CHRISTMAS ERA",
    headlinePrefix: "Christmas looks better ",
    headlineItalic: "together.",
    subcopy:
      "For the romantics, the snack lovers and those already mentally out of office.",
    ctaLabel: "Shop the Christmas Era",
    ctaHref: "/collections/the-christmas-era",
    imageSrc: "/slider/Joyful Christmas Cabin Couple in Festive Apparel.png",
    imageAlt:
      "Couple in falling snow wearing Out of Office Christmas Long Sleeve Tee and You & Snacks Christmas Crewneck",
    imagePosition: "object-[center_22%]",
  },
  {
    id: "different-moods",
    layout: "split-green",
    eyebrow: "HOLIDAY COLLECTION",
    headlinePrefix: "Different moods. ",
    headlineItalic: "Same cozy era.",
    subcopy: "A little festive. A little playful. Entirely you.",
    ctaLabel: "Find Your Christmas Mood",
    ctaHref: "/shop",
    imageSrc: "/slider/Cosy Christmas Market Couple.png",
    imageAlt:
      "Couple wearing Little Festive Sausage and Little Evergreen Christmas crewnecks",
    imagePosition: "object-[center_22%]",
  },
  {
    id: "little-moments",
    layout: "split-cherry",
    eyebrow: "THE COZY EDIT",
    headlinePrefix: "Made for the ",
    headlineItalic: "little moments.",
    subcopy:
      "Good company, cozy layers and the things that make Christmas feel like home.",
    ctaLabel: "Explore the Cozy Edit",
    ctaHref: "/collections/the-cozy-edit",
    imageSrc: "/slider/Festive Cabin Cosy Moments.png",
    imageAlt:
      "Couple relaxing indoors wearing Little Festive Sausage and Santa's Little Troublemakers crewnecks",
    imagePosition: "object-[center_25%]",
  },
];

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const slide = SLIDES[activeIndex];
  const isFullbleed = slide.layout === "fullbleed";

  return (
    <section
      aria-label="Featured holiday editorial"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full overflow-hidden bg-paper-ivory"
    >
      <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] w-full">
        <AnimatePresence mode="wait">
          {slide.layout === "fullbleed" ? (
            <motion.div
              key={slide.id}
              initial={activeIndex === 0 ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] w-full flex items-end"
            >
              <motion.div
                initial={activeIndex === 0 ? false : { scale: 1.04 }}
                animate={{ scale: 1 }}
                transition={{ duration: 6.5, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <Image
                  src={slide.imageSrc}
                  alt={slide.imageAlt}
                  fill
                  priority
                  sizes="100vw"
                  className={`object-cover ${slide.imagePosition}`}
                />
                <div className="absolute inset-0 bg-ink-black/25" />
                <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink-black/75 via-ink-black/30 to-transparent" />
              </motion.div>

              <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-10 lg:px-14 pb-20 sm:pb-24 pt-24">
                <div className="max-w-2xl">
                  <motion.p
                    initial={activeIndex === 0 ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08, duration: 0.4 }}
                    className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-paper-ivory/85 mb-3"
                  >
                    {slide.eyebrow}
                  </motion.p>

                  <motion.h1
                    initial={activeIndex === 0 ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="font-serif text-[44px] sm:text-[60px] lg:text-[74px] leading-[0.98] tracking-[-0.015em] text-paper-ivory mb-4"
                  >
                    {slide.headlinePrefix}
                    <span className="italic">{slide.headlineItalic}</span>
                  </motion.h1>

                  <motion.p
                    initial={activeIndex === 0 ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.24, duration: 0.45 }}
                    className="font-sans text-[14px] sm:text-[15px] leading-relaxed text-paper-ivory/90 max-w-lg mb-8"
                  >
                    {slide.subcopy}
                  </motion.p>

                  <motion.div
                    initial={activeIndex === 0 ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32, duration: 0.45 }}
                  >
                    <Button href={slide.ctaHref} variant="light-hero" withArrow>
                      {slide.ctaLabel}
                    </Button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={slide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px] sm:min-h-[600px] lg:min-h-[660px]"
            >
              {/* Left Solid Color Panel (We Are AMMA inspired split) */}
              <div
                className={`lg:col-span-6 text-paper-ivory flex flex-col justify-center px-5 sm:px-12 lg:px-16 py-12 sm:py-16 lg:py-20 ${
                  slide.layout === "split-green"
                    ? "bg-forest-green"
                    : "bg-vintage-cherry"
                }`}
              >
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08, duration: 0.4 }}
                  className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-paper-ivory/80 mb-4"
                >
                  {slide.eyebrow}
                </motion.p>

                <motion.h2
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.16, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="font-serif text-[44px] sm:text-[56px] lg:text-[68px] leading-[0.98] tracking-[-0.015em] mb-5"
                >
                  {slide.headlinePrefix}
                  <span className="italic">{slide.headlineItalic}</span>
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.24, duration: 0.45 }}
                  className="font-sans text-[14px] sm:text-[15px] leading-relaxed text-paper-ivory/88 max-w-md mb-8"
                >
                  {slide.subcopy}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.32, duration: 0.45 }}
                >
                  <Button href={slide.ctaHref} variant="light-hero" withArrow>
                    {slide.ctaLabel}
                  </Button>
                </motion.div>
              </div>

              {/* Right Edge-to-Edge Editorial Photography (No nested cards/boxes) */}
              <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[360px] lg:min-h-full overflow-hidden">
                <motion.div
                  initial={{ scale: 1.045 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 6, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={slide.imageSrc}
                    alt={slide.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={`object-cover ${slide.imagePosition}`}
                  />
                </motion.div>
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink-black/45 to-transparent lg:hidden" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimal Line Slider Indicators (_ _ _) — No Numbers, No Boxed Cards */}
        <div className="absolute bottom-6 inset-x-0 z-20 pointer-events-none">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 flex items-center justify-between">
            <div
              role="tablist"
              aria-label="Hero slide indicators"
              className="pointer-events-auto flex items-center gap-2.5 py-2"
            >
              {SLIDES.map((s, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${s.id}`}
                    onClick={() => setActiveIndex(idx)}
                    className="py-2 cursor-pointer group focus-visible:outline-none"
                  >
                    <span
                      className={`relative block h-[2px] transition-all duration-300 ${
                        isActive ? "w-10" : "w-6 group-hover:w-8"
                      } ${
                        isFullbleed
                          ? "bg-paper-ivory/35"
                          : "bg-paper-ivory/40 lg:bg-paper-ivory/35"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          key={`${s.id}-${activeIndex}-${isPaused}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: isPaused ? 0.35 : 1 }}
                          transition={{
                            duration: isPaused ? 0.3 : SLIDE_DURATION_MS / 1000,
                            ease: "linear",
                          }}
                          style={{ transformOrigin: "left" }}
                          className="absolute inset-0 bg-paper-ivory"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Minimal Arrow Touch Controls */}
            <div className="pointer-events-auto flex items-center gap-4">
              <motion.button
                type="button"
                aria-label="Previous slide"
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.92 }}
                onClick={prevSlide}
                className="p-2 text-paper-ivory/85 hover:text-paper-ivory transition-colors duration-200 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
              </motion.button>
              <motion.button
                type="button"
                aria-label="Next slide"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.92 }}
                onClick={nextSlide}
                className="p-2 text-paper-ivory/85 hover:text-paper-ivory transition-colors duration-200 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
