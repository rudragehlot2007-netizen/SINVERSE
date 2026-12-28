'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Plus,
  QrCode,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { EventCategory, EventConfig, PricingRules } from '@/types/database';
import { calculateRegistrationFees } from '@/lib/pricing';

interface RegistrationSectionProps {
  event: EventConfig;
  categories: EventCategory[];
  pricingRules: PricingRules;
  selectedSlugs: string[];
  onChangeSelectedSlugs: (slugs: string[]) => void;
}

interface TeamMemberDraft {
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

const STEPS = [
  { id: 1, label: 'Identity' },
  { id: 2, label: 'Selection' },
  { id: 3, label: 'Details' },
  { id: 4, label: 'Review & Submit' },
];

export function RegistrationSection({
  event,
  categories,
  pricingRules,
  selectedSlugs,
  onChangeSelectedSlugs,
}: RegistrationSectionProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1: Personal Info
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [city, setCity] = useState('');
  const [age, setAge] = useState('');

  // Step 3: Conditional Category Details
  const [esGame, setEsGame] = useState('');
  const [esTeamName, setEsTeamName] = useState('');
  const [esType, setEsType] = useState<'solo' | 'squad'>('solo');
  const [esMembers, setEsMembers] = useState<TeamMemberDraft[]>([]);

  const [companyName, setCompanyName] = useState('');
  const [boothRequirements, setBoothRequirements] = useState('');

  const [stallName, setStallName] = useState('');
  const [stallType, setStallType] = useState<'foods' | 'accessories' | 'others'>('foods');
  const [stallDescription, setStallDescription] = useState('');

  // Step 4: Consent
  const [consentAccepted, setConsentAccepted] = useState(false);

  const selectedCategories = useMemo(
    () => categories.filter((c) => selectedSlugs.includes(c.slug)),
    [categories, selectedSlugs]
  );

  const fees = useMemo(
    () => calculateRegistrationFees(selectedCategories, pricingRules),
    [selectedCategories, pricingRules]
  );

  const toggleCategory = (slug: string, enabled: boolean) => {
    if (!enabled) return;
    if (selectedSlugs.includes(slug)) {
      onChangeSelectedSlugs(selectedSlugs.filter((s) => s !== slug));
    } else {
      onChangeSelectedSlugs([...selectedSlugs, slug]);
    }
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (fullName.trim().length < 2) return 'Please enter your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        return 'Please enter a valid email address.';
      if (!/^[+\d\s()-]{8,20}$/.test(phone.trim()))
        return 'Please enter a valid phone number.';
      if (collegeName.trim().length < 2)
        return 'Please enter your college, organization, or company name.';
      if (city.trim().length < 2) return 'Please enter your city.';
      if (age.trim() !== '') {
        const numAge = Number(age);
        if (!Number.isInteger(numAge) || numAge < 13 || numAge > 99) {
          return 'Age must be between 13 and 99.';
        }
      }
    }
    if (targetStep === 2) {
      if (selectedSlugs.length === 0) {
        return 'Select at least one option to proceed.';
      }
    }
    if (targetStep === 3) {
      if (selectedSlugs.includes('esports-participation')) {
        if (esGame.trim().length < 2) return 'Esports: Game selection is required.';
        if (esTeamName.trim().length < 2)
          return 'Esports: Player or team name is required.';
      }
      if (selectedSlugs.includes('comic-con-company-booth')) {
        if (companyName.trim().length < 2)
          return 'Comic-Con Booth: Company name is required.';
      }
      if (selectedSlugs.includes('stalls')) {
        if (stallName.trim().length < 2) return 'Stall: Stall / Brand name is required.';
      }
    }
    return null;
  };

  const handleNext = () => {
    setErrorMsg(null);
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    const step3Err = validateStep(3);
    if (step3Err) {
      setErrorMsg(step3Err);
      setStep(3);
      return;
    }
    if (!consentAccepted) {
      setErrorMsg('Please accept the privacy and participation acknowledgement.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        collegeName: collegeName.trim(),
        city: city.trim(),
        age: age.trim() ? Number(age) : null,
        selectedCategorySlugs: selectedSlugs,
        consentAccepted: true,
        categoryDetails: {
          ...(selectedSlugs.includes('esports-participation')
            ? {
                'esports-participation': {
                  gameSelection: esGame.trim(),
                  playerOrTeamName: esTeamName.trim(),
                  participationType: esType,
                  members: esMembers.filter((m) => m.fullName.trim().length > 0),
                },
              }
            : {}),
          ...(selectedSlugs.includes('comic-con-company-booth')
            ? {
                'comic-con-company-booth': {
                  companyName: companyName.trim(),
                  boothRequirements: boothRequirements.trim(),
                },
              }
            : {}),
          ...(selectedSlugs.includes('stalls')
            ? {
                stalls: {
                  stallName: stallName.trim(),
                  stallType,
                  stallDescription: stallDescription.trim(),
                },
              }
            : {}),
        },
      };

      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Registration failed. Please review your details.');
        setSubmitting(false);
        return;
      }

      router.push(
        `/registration/success?code=${encodeURIComponent(
          data.registration_code
        )}&email=${encodeURIComponent(email.trim().toLowerCase())}`
      );
    } catch {
      setErrorMsg('Network error while submitting registration. Please try again.');
      setSubmitting(false);
    }
  };

  const hasExtraDetails =
    selectedSlugs.includes('esports-participation') ||
    selectedSlugs.includes('comic-con-company-booth') ||
    selectedSlugs.includes('stalls');

  return (
    <section id="register" className="relative mx-auto max-w-5xl px-4 py-24 sm:px-6">
      <div className="mb-12 text-center">
        <span className="font-tech inline-block rounded border border-[#39FF14]/35 bg-[#0A1710] px-3 py-1 text-xs font-bold tracking-[0.26em] text-[#39FF14] uppercase">
          Survivor Enlistment
        </span>
        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[0.06em] text-[#F5F5F5] uppercase sm:text-5xl">
          SECURE YOUR PLACE IN{' '}
          <span className="text-[#39FF14] neon-glow-text">THE LAST GENERATION.</span>
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-[#89918C]">
          <span>General Public Entry: ₹200 · Esports: ₹100 · Booths & Stalls: ₹10,000</span>
          <Link
            href="/registration/success"
            className="inline-flex items-center gap-1.5 font-tech font-bold tracking-[0.16em] text-[#00FF88] uppercase hover:underline"
          >
            <QrCode className="h-3.5 w-3.5" />
            Already registered? Retrieve QR Ticket
          </Link>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6 sm:p-10">
        {/* Progress Steps */}
        <div className="mb-8 grid grid-cols-4 gap-2 sm:gap-4">
          {STEPS.map((s) => {
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <div key={s.id} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border font-display text-xs font-bold transition-all ${
                    completed
                      ? 'border-[#39FF14] bg-[#39FF14] text-[#030504]'
                      : active
                      ? 'border-[#39FF14] bg-[#0A1710] text-[#39FF14] shadow-[0_0_16px_rgba(57,255,20,0.35)]'
                      : 'border-[#252A27] bg-[#030504] text-[#89918C]'
                  }`}
                >
                  {completed ? <Check className="h-4 w-4" /> : s.id}
                </div>
                <span
                  className={`font-tech mt-2 text-[11px] font-bold tracking-[0.16em] uppercase ${
                    active || completed ? 'text-[#F5F5F5]' : 'text-[#89918C]'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        {!event.registration_open && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-sm text-amber-200">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />
            <span>Registration is currently paused by the event organizers.</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/50 bg-red-950/40 p-4 text-sm text-red-200"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 1: PERSONAL INFORMATION */}
          {step === 1 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="font-tech mb-1.5 block text-xs font-bold tracking-[0.18em] text-[#00FF88] uppercase">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#89918C]/60 focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-tech mb-1.5 block text-xs font-bold tracking-[0.18em] text-[#00FF88] uppercase">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="survivor@domain.com"
                  className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#89918C]/60 focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-tech mb-1.5 block text-xs font-bold tracking-[0.18em] text-[#00FF88] uppercase">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#89918C]/60 focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-tech mb-1.5 block text-xs font-bold tracking-[0.18em] text-[#00FF88] uppercase">
                  College / Company / Organization *
                </label>
                <input
                  type="text"
                  required
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder="Your college, brand, or organization"
                  className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#89918C]/60 focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-tech mb-1.5 block text-xs font-bold tracking-[0.18em] text-[#00FF88] uppercase">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#89918C]/60 focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-tech mb-1.5 block text-xs font-bold tracking-[0.18em] text-[#89918C] uppercase">
                    Age (Optional)
                  </label>
                  <input
                    type="number"
                    min={13}
                    max={99}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="18"
                    className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#89918C]/60 focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DISCIPLINE / PASS SELECTION */}
          {step === 2 && (
            <div>
              <p className="mb-4 text-sm text-[#89918C]">
                Select one or more passes, esports participation, company booth, or stall
                bookings.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {categories.map((cat) => {
                  const selected = selectedSlugs.includes(cat.slug);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      disabled={!cat.registration_enabled}
                      onClick={() => toggleCategory(cat.slug, cat.registration_enabled)}
                      className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-[#39FF14] bg-[#0A1710] shadow-[0_0_20px_rgba(57,255,20,0.2)]'
                          : 'border-[#252A27] bg-[#030504]/80 hover:border-[#39FF14]/40'
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-extrabold tracking-[0.08em] text-[#F5F5F5] uppercase">
                            {cat.name}
                          </span>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                              selected
                                ? 'border-[#39FF14] bg-[#39FF14] text-[#030504]'
                                : 'border-[#89918C]'
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </div>
                        <p className="font-tech mt-1 text-xs text-[#89918C]">
                          {cat.timing_label}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#252A27] pt-2.5">
                        <span className="font-tech text-[11px] tracking-[0.18em] text-[#89918C] uppercase">
                          Fee
                        </span>
                        <span className="font-display text-xs font-bold text-[#39FF14]">
                          {cat.fee_label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: CONDITIONAL DETAILS */}
          {step === 3 && (
            <div className="space-y-6">
              {!hasExtraDetails && (
                <div className="rounded-xl border border-[#39FF14]/30 bg-[#0A1710]/60 p-5 text-sm text-[#F5F5F5]">
                  No additional details are required for{' '}
                  <strong className="text-[#39FF14]">General Public Entry</strong>. Click{' '}
                  <strong>Next Step</strong> to review and submit.
                </div>
              )}

              {selectedSlugs.includes('esports-participation') && (
                <div className="rounded-xl border border-[#39FF14]/30 bg-[#030504]/80 p-5 space-y-4">
                  <h3 className="font-display text-sm font-extrabold tracking-[0.14em] text-[#39FF14] uppercase">
                    Esports Participation Details (₹100)
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Game Selection *
                      </label>
                      <input
                        type="text"
                        value={esGame}
                        onChange={(e) => setEsGame(e.target.value)}
                        placeholder="e.g. Valorant / BGMI"
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Player / Team Name *
                      </label>
                      <input
                        type="text"
                        value={esTeamName}
                        onChange={(e) => setEsTeamName(e.target.value)}
                        placeholder="In-game alias or squad"
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Format *
                      </label>
                      <select
                        value={esType}
                        onChange={(e) => setEsType(e.target.value as 'solo' | 'squad')}
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      >
                        <option value="solo">Solo</option>
                        <option value="squad">Squad</option>
                      </select>
                    </div>
                  </div>
                  {esType === 'squad' && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEsMembers((prev) => [
                            ...prev,
                            { fullName: '', email: '', phone: '', role: 'player' },
                          ])
                        }
                        className="inline-flex items-center gap-1 text-xs text-[#39FF14] hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Squad Member
                      </button>
                      {esMembers.map((m, idx) => (
                        <div key={idx} className="grid gap-2 sm:grid-cols-3">
                          <input
                            type="text"
                            placeholder="Player Name / IGN"
                            value={m.fullName}
                            onChange={(e) => {
                              const copy = [...esMembers];
                              copy[idx].fullName = e.target.value;
                              setEsMembers(copy);
                            }}
                            className="rounded border border-[#252A27] bg-[#080D0A] px-3 py-2 text-xs text-[#F5F5F5]"
                          />
                          <input
                            type="text"
                            placeholder="Role"
                            value={m.role}
                            onChange={(e) => {
                              const copy = [...esMembers];
                              copy[idx].role = e.target.value;
                              setEsMembers(copy);
                            }}
                            className="rounded border border-[#252A27] bg-[#080D0A] px-3 py-2 text-xs text-[#F5F5F5]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEsMembers((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="inline-flex items-center justify-center rounded border border-red-500/30 px-2 py-2 text-xs text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {selectedSlugs.includes('comic-con-company-booth') && (
                <div className="rounded-xl border border-[#39FF14]/30 bg-[#030504]/80 p-5 space-y-4">
                  <h3 className="font-display text-sm font-extrabold tracking-[0.14em] text-[#39FF14] uppercase">
                    Comic-Con Company Booth (₹10,000 / Company)
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Company / Brand Name *
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Registered company or studio name"
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Booth Requirements (Optional)
                      </label>
                      <input
                        type="text"
                        value={boothRequirements}
                        onChange={(e) => setBoothRequirements(e.target.value)}
                        placeholder="Power, display tables, backdrop notes"
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {selectedSlugs.includes('stalls') && (
                <div className="rounded-xl border border-[#39FF14]/30 bg-[#030504]/80 p-5 space-y-4">
                  <h3 className="font-display text-sm font-extrabold tracking-[0.14em] text-[#39FF14] uppercase">
                    Stall Booking (₹10,000 / Stall)
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Stall / Brand Name *
                      </label>
                      <input
                        type="text"
                        value={stallName}
                        onChange={(e) => setStallName(e.target.value)}
                        placeholder="Name of your stall or brand"
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Stall Category *
                      </label>
                      <select
                        value={stallType}
                        onChange={(e) =>
                          setStallType(
                            e.target.value as 'foods' | 'accessories' | 'others'
                          )
                        }
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      >
                        <option value="foods">Foods</option>
                        <option value="accessories">Accessories</option>
                        <option value="others">Others</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#89918C]">
                        Items / Setup Description (Optional)
                      </label>
                      <input
                        type="text"
                        value={stallDescription}
                        onChange={(e) => setStallDescription(e.target.value)}
                        placeholder="Brief description of products or food items"
                        className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: REVIEW, FEE BREAKDOWN & CONSENT */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#252A27] bg-[#030504]/80 p-5">
                  <h4 className="font-tech text-xs font-bold tracking-[0.2em] text-[#00FF88] uppercase">
                    Participant Summary
                  </h4>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#89918C]">Name</dt>
                      <dd className="font-semibold text-[#F5F5F5]">{fullName}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#89918C]">Email</dt>
                      <dd className="text-[#F5F5F5]">{email}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#89918C]">Phone</dt>
                      <dd className="text-[#F5F5F5]">{phone}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#89918C]">Organization</dt>
                      <dd className="text-[#F5F5F5]">{collegeName}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#89918C]">City</dt>
                      <dd className="text-[#F5F5F5]">{city}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-[#39FF14]/35 bg-[#0A1710]/70 p-5">
                  <h4 className="font-tech flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#39FF14] uppercase">
                    <CreditCard className="h-4 w-4" />
                    Fee Breakdown (Server-Verified)
                  </h4>
                  <div className="mt-3 space-y-2 text-sm">
                    {selectedCategories.map((cat) => (
                      <div key={cat.id} className="flex justify-between gap-2">
                        <span className="text-[#F5F5F5]">{cat.name}</span>
                        <span className="font-tech shrink-0 font-bold text-[#00FF88]">
                          {cat.fee_label}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-[#252A27] pt-2 flex justify-between font-bold">
                      <span className="text-[#F5F5F5]">Calculated Payable Total</span>
                      <span className="font-display text-base text-[#39FF14]">
                        ₹{fees.totalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {!pricingRules.payment_gateway_active && fees.totalAmount > 0 && (
                <div className="flex items-start gap-3 rounded-xl border border-[#00FF88]/30 bg-[#080D0A] p-4 text-xs text-[#89918C]">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#00FF88]" />
                  <span>
                    <strong className="text-[#F5F5F5]">Razorpay Gateway Pending:</strong>{' '}
                    Your registration will be recorded with status{' '}
                    <code className="text-[#39FF14]">pending</code>. Paid tickets are
                    activated only after server-side Razorpay verification once merchant
                    credentials are enabled.
                  </span>
                </div>
              )}

              <label className="flex items-start gap-3 rounded-xl border border-[#252A27] bg-[#030504] p-4 text-xs text-[#89918C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#39FF14]"
                />
                <span>
                  I confirm that the above details are accurate and I agree to the
                  SINVERSE DOOMSDAY privacy policy, participant guidelines, and server-side
                  verification rules.
                </span>
              </label>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between border-t border-[#252A27] pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep((s) => Math.max(1, s - 1));
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#252A27] bg-[#030504] px-5 py-3 font-tech text-xs font-bold tracking-[0.18em] text-[#F5F5F5] uppercase hover:border-[#39FF14]/50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="font-display inline-flex items-center gap-2 rounded-lg bg-[#39FF14] px-6 py-3 text-xs font-extrabold tracking-[0.18em] text-[#030504] uppercase shadow-[0_0_20px_rgba(57,255,20,0.3)] hover:bg-[#00FF88]"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting || !event.registration_open}
                className="font-display inline-flex items-center gap-2 rounded-lg bg-[#39FF14] px-7 py-3.5 text-xs font-extrabold tracking-[0.2em] text-[#030504] uppercase shadow-[0_0_26px_rgba(57,255,20,0.4)] hover:bg-[#00FF88] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Transmitting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Complete Registration
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
