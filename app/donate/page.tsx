import React from 'react';
import Breadcrumbs from '@/components/shared/Breadcrumbs';
import RazorpayDonateSection from '@/components/donations/RazorpayDonateSection';

export const metadata = {
  title: 'Donate | Pediatric Kidney Foundation',
  description: 'Support Pediatric Kidney Foundation in providing early diagnosis, treatment aid, and family support for children with kidney diseases.'
};

export default function DonatePage() {
  return (
    <div className="bg-warm-white min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Donate' }]} />
        <RazorpayDonateSection />
      </div>
    </div>
  );
}
