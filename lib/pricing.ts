import type { EventCategory, PricingRules } from '@/types/database';

export interface FeeBreakdown {
  generalEntryFee: number;
  activityFee: number;
  totalAmount: number;
  hasUnconfirmedFees: boolean;
  unconfirmedCategories: string[];
  policyNote: string;
}

/**
 * Computes registration fees from authoritative category configs and pricing rules.
 * Server-side registration routes always recompute this independently.
 */
export function calculateRegistrationFees(
  selectedCategories: EventCategory[],
  rules: PricingRules
): FeeBreakdown {
  let activityFee = 0;
  const unconfirmedCategories: string[] = [];

  for (const cat of selectedCategories) {
    if (cat.fee_amount === null || cat.fee_amount === undefined) {
      unconfirmedCategories.push(cat.name);
    } else {
      activityFee += cat.fee_amount;
    }
  }

  const allFree =
    selectedCategories.length > 0 &&
    selectedCategories.every((c) => c.fee_amount === 0);

  let generalEntryFee = 0;
  if (rules.combine_general_with_activity && selectedCategories.length > 0) {
    if (!allFree || rules.require_general_entry_for_free_events) {
      generalEntryFee = rules.general_entry_fee;
    }
  }

  const totalAmount = generalEntryFee + activityFee;

  const policyNote = rules.combine_general_with_activity
    ? `Includes ₹${generalEntryFee} general entry + ₹${activityFee} activity fees.`
    : `General entry fee (₹${rules.general_entry_fee}) combination policy is pending final organizer confirmation. Current calculated activity subtotal: ₹${activityFee}.`;

  return {
    generalEntryFee,
    activityFee,
    totalAmount,
    hasUnconfirmedFees: unconfirmedCategories.length > 0,
    unconfirmedCategories,
    policyNote,
  };
}
