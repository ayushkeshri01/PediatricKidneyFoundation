'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Leader } from '@/content/foundation';

interface LeadershipGridProps {
  members: Leader[];
}

export default function LeadershipGrid({ members }: LeadershipGridProps) {
  const [flippedIndex, setFlippedIndex] = useState<number | null>(null);

  const handleToggle = (idx: number) => {
    setFlippedIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-20 my-6">
      {members.map((leader, idx) => {
        const isFlipped = flippedIndex === idx;

        return (
          <div
            key={idx}
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label={`${leader.name} — hover or press to view biography`}
            onClick={() => handleToggle(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggle(idx);
              }
            }}
            className="group cursor-pointer focus:outline-none [perspective:1200px]"
          >
            <div
              className={`relative w-full transition-transform duration-700 ease-out [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)] ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
            >
              {/* Front Face: Portrait + Centered Name */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 [backface-visibility:hidden] flex flex-col">
                <div className="relative w-full aspect-[3/4] overflow-hidden bg-off-white">
                  <Image
                    src={leader.image}
                    alt={leader.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4 text-center bg-white">
                  <h2 className="text-base font-bold text-navy">
                    {leader.name}
                  </h2>
                </div>
              </div>

              {/* Back Face: 180° Flipped Bio Card */}
              <div
                className={`absolute inset-0 bg-navy text-white rounded-2xl shadow-xl border border-teal/30 [backface-visibility:hidden] [transform:rotateY(180deg)] flex flex-col justify-center overflow-y-auto ${
                  leader.bio.length > 350 ? 'p-5' : 'p-6 sm:p-7'
                }`}
              >
                <div className="w-10 h-1 bg-teal rounded-full mx-auto mb-3 shrink-0" />
                <h2 className="text-base sm:text-lg font-bold text-white text-center mb-2.5 shrink-0">
                  {leader.name}
                </h2>
                <p
                  className={`text-white/90 text-center ${
                    leader.bio.length > 350
                      ? 'text-[11px] sm:text-xs leading-snug'
                      : 'text-xs sm:text-sm leading-relaxed'
                  }`}
                >
                  {leader.bio.includes('Vikas Group') ? (
                    <>
                      {leader.bio.split('Vikas Group')[0]}
                      <a
                        href="https://www.vikasgroup.in/"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-turquoise underline underline-offset-2 hover:text-white font-semibold transition-colors"
                      >
                        Vikas Group
                      </a>
                      {leader.bio.split('Vikas Group')[1]}
                    </>
                  ) : (
                    leader.bio
                  )}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
