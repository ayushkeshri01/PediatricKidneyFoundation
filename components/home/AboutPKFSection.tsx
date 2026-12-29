import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { foundationData } from '@/content/foundation';

export default function AboutPKFSection() {
  return (
    <section className="py-16 lg:py-20 bg-off-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          {/* Text Content */}
          <div className="lg:col-span-6 space-y-6">
            <div className="reveal-left">
              <h2 className="text-2xl sm:text-3xl lg:text-[2rem] text-navy font-bold mb-3 leading-tight">
                About PKF
              </h2>
              <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                {foundationData.aboutPKF}
              </p>
            </div>

            <div className="stagger-item p-5 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-xs">
              <h3 className="text-lg sm:text-xl font-bold text-navy mb-2">
                Why Pediatric Kidney Health Matters
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                {foundationData.whyPediatricKidneyHealthMatters}
              </p>
            </div>

            <div className="stagger-item p-5 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-xs">
              <h3 className="text-lg sm:text-xl font-bold text-navy mb-2">
                Who We Help
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                {foundationData.whoWeHelp}
              </p>
            </div>

            <div className="reveal pt-1">
              <Link
                href="/about"
                id="about-history-link"
                className="inline-flex items-center gap-2 text-navy font-bold border-b-2 border-teal pb-1 hover:text-teal transition-colors text-sm"
              >
                About PKF
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Visual Presentation */}
          <div className="lg:col-span-6 relative reveal-right">
            <div className="relative z-10 p-3 sm:p-4 bg-white shadow-xl rounded-2xl sm:rounded-3xl border border-gray-100">
              <div className="relative h-72 sm:h-96 lg:h-[440px] w-full overflow-hidden rounded-xl sm:rounded-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200"
                  alt="Pediatric Kidney Foundation Care"
                  fill
                  className="parallax-image object-cover"
                  data-parallax-speed="0.05"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
