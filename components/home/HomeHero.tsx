import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Heart, Users, Stethoscope } from 'lucide-react';

export default function HomeHero() {
  return (
    <section className="relative bg-navy overflow-hidden py-14 sm:py-16 lg:py-20">
      {/* Ambient background styling */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[520px] h-[520px] bg-teal rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 w-[440px] h-[440px] bg-coral rounded-full blur-[130px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Hero Content */}
          <div className="lg:col-span-6 text-white reveal active">
            {/* Main Headline */}
            <h1 className="animate-hero-title text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold mb-5 leading-[1.15] tracking-tight">
              Saving Young Kidneys, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sand via-turquoise to-white">
                Securing Young Lives
              </span>
            </h1>

            {/* Subtitle */}
            <p className="animate-hero-text text-base sm:text-lg text-white/90 mb-7 max-w-xl leading-relaxed font-normal">
              Supporting Children with Kidney Diseases Through Awareness, Early Care, and Community Support.
            </p>

            {/* Buttons */}
            <div className="animate-hero-cta flex flex-wrap gap-3 mb-8">
              <Link
                href="/contact"
                id="hero-cta-help-link"
                className="bg-coral text-white px-5 sm:px-6 py-3 rounded-xl font-bold text-center shadow-lg shadow-coral/25 hover:brightness-110 active:scale-95 transition-all inline-flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                Get Help for Your Child
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/get-involved"
                id="hero-cta-donate-link"
                className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white px-5 sm:px-6 py-3 rounded-xl font-bold text-center active:scale-95 transition-all inline-flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <Heart className="w-4 h-4 text-coral fill-coral/30" />
                Donate
              </Link>
              <Link
                href="/get-involved"
                id="hero-cta-partner-link"
                className="bg-teal text-white hover:brightness-110 px-5 sm:px-6 py-3 rounded-xl font-bold text-center active:scale-95 transition-all inline-flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                Partner With Us
              </Link>
            </div>

            {/* Quick Help */}
            <div className="animate-hero-cta pt-5 border-t border-white/15">
              <span className="text-[11px] font-bold uppercase tracking-widest text-sand block mb-3">
                Quick Help
              </span>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  id="quick-help-doctor"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 rounded-xl text-xs sm:text-sm font-semibold text-white border border-white/15 transition-all"
                >
                  <Stethoscope className="w-4 h-4 text-teal shrink-0" />
                  <span>Find a Pediatric Nephrologist</span>
                </Link>
                <Link
                  href="/support"
                  id="quick-help-parent-groups"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 rounded-xl text-xs sm:text-sm font-semibold text-white border border-white/15 transition-all"
                >
                  <Users className="w-4 h-4 text-coral shrink-0" />
                  <span>Parent Support Groups</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Upscaled 16:9 Foundation Banner */}
          <div className="lg:col-span-6 reveal active">
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-2 border-white/25 bg-white aspect-video w-full">
              <Image
                src="/hero-banner.jpg"
                alt="Pediatric Kidney Foundation - Saving Young Kidneys, Securing Young Lives"
                fill
                priority
                quality={95}
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
