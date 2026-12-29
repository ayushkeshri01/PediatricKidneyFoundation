import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import { leadershipMembers } from '@/content/foundation';

export const metadata = {
  title: 'Leadership | Pediatric Kidney Foundation',
  description: 'Leadership of the Pediatric Kidney Foundation.'
};

export default function LeadershipPage() {
  return (
    <div className="bg-warm-white min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'About PKF', href: '/about' }, { label: 'Leadership' }]} />

        {/* Leadership Header */}
        <div className="my-8">
          <h1 className="text-4xl text-navy font-bold mb-4">
            Leadership
          </h1>
        </div>

        {/* Leaders List */}
        <div className="space-y-6 my-8">
          {leadershipMembers.map((leader, idx) => (
            <article
              key={idx}
              className="bg-white p-6 sm:p-8 rounded-3xl shadow-xs border border-gray-100 flex flex-col sm:flex-row items-start gap-6 hover:shadow-md transition-shadow"
            >
                <div className="relative w-28 sm:w-36 aspect-[3/4] rounded-2xl overflow-hidden bg-white border border-gray-200 shrink-0">
                  <Image
                    src={leader.image}
                    alt={leader.name}
                    fill
                    sizes="(max-width: 640px) 112px, 144px"
                    className="object-contain"
                  />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold text-navy mb-2">
                    {leader.name}
                  </h2>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    {leader.bio}
                  </p>
                </div>
            </article>
          ))}
        </div>

        {/* Back navigation */}
        <div className="pt-8 border-t border-gray-200">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-sm font-bold text-navy hover:text-teal transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> About PKF
          </Link>
        </div>
      </div>
    </div>
  );
}
