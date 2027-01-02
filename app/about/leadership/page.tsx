import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import LeadershipGrid from '@/components/about/LeadershipGrid';
import { leadershipMembers } from '@/content/foundation';

export const metadata = {
  title: 'Leadership | Pediatric Kidney Foundation',
  description: 'Leadership of the Pediatric Kidney Foundation.'
};

export default function LeadershipPage() {
  return (
    <div className="bg-warm-white min-h-screen py-4 sm:py-6">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'About PKF', href: '/about' }, { label: 'Leadership' }]} />

        {/* Leadership Header */}
        <div className="mt-1 mb-5">
          <h1 className="text-3xl sm:text-4xl text-navy font-bold">
            Leadership
          </h1>
        </div>

        {/* 3-Column 180° Flip Portrait Cards */}
        <LeadershipGrid members={leadershipMembers} />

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
