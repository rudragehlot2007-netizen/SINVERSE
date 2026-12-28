'use client';

import React, { useState } from 'react';
import { AtmosphericBackdrop } from '@/components/AtmosphericBackdrop';
import { Navbar } from '@/components/Navbar';
import { DoomsdayHero } from '@/components/hero/DoomsdayHero';
import { IntroSection } from '@/components/IntroSection';
import { CountdownSection } from '@/components/CountdownSection';
import { EventCategoriesSection } from '@/components/events/EventCategoriesSection';
import { ScheduleSection } from '@/components/events/ScheduleSection';
import { RegistrationSection } from '@/components/registration/RegistrationSection';
import { FaqSection } from '@/components/FaqSection';
import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';
import type { PublicSiteData } from '@/lib/data/public';

interface HomeClientShellProps {
  data: PublicSiteData;
}

export function HomeClientShell({ data }: HomeClientShellProps) {
  const [selectedCategorySlugs, setSelectedCategorySlugs] = useState<string[]>([]);

  const handleSelectCategoryFromCard = (slug: string) => {
    setSelectedCategorySlugs((prev) =>
      prev.includes(slug) ? prev : [...prev, slug]
    );
    const el = document.getElementById('register');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#030504] text-[#F5F5F5]">
      <AtmosphericBackdrop />
      <Navbar />
      <main>
        <DoomsdayHero />
        <IntroSection event={data.event} />
        <CountdownSection event={data.event} />
        <EventCategoriesSection
          categories={data.categories}
          onSelectCategory={handleSelectCategoryFromCard}
        />
        <ScheduleSection event={data.event} />
        <RegistrationSection
          event={data.event}
          categories={data.categories}
          pricingRules={data.pricingRules}
          selectedSlugs={selectedCategorySlugs}
          onChangeSelectedSlugs={setSelectedCategorySlugs}
        />
        <FaqSection faqs={data.faqs} />
        <ContactSection contactInfo={data.contactInfo} />
      </main>
      <Footer contactInfo={data.contactInfo} />
    </div>
  );
}
