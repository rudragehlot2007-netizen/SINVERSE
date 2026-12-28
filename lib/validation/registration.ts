import { z } from 'zod';

export const TeamMemberSchema = z.object({
  fullName: z.string().trim().min(2, 'Member name is required').max(100),
  email: z.string().trim().email('Invalid member email').optional().or(z.literal('')),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  role: z.string().trim().max(60).optional().or(z.literal('')),
});

export const RegistrationSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email address is required').max(160),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{8,20}$/, 'Enter a valid phone number'),
  collegeName: z.string().trim().min(2, 'College / institution name is required').max(160),
  city: z.string().trim().min(2, 'City is required').max(100),
  age: z
    .union([z.number().int().min(13).max(99), z.null(), z.undefined()])
    .optional(),
  selectedCategorySlugs: z
    .array(z.string().trim().min(1))
    .min(1, 'Select at least one event category'),
  consentAccepted: z.literal(true, {
    error: 'You must accept the privacy and participation terms to register',
  }),
  categoryDetails: z
    .object({
      'esports-participation': z
        .object({
          gameSelection: z.string().trim().min(2, 'Game selection is required').max(80),
          playerOrTeamName: z.string().trim().min(2, 'Player or team name is required').max(100),
          participationType: z.enum(['solo', 'squad']),
          members: z.array(TeamMemberSchema).max(5).optional().default([]),
        })
        .optional(),
      'comic-con-company-booth': z
        .object({
          companyName: z.string().trim().min(2, 'Company name is required').max(140),
          boothRequirements: z.string().trim().max(400).optional().or(z.literal('')),
        })
        .optional(),
      stalls: z
        .object({
          stallName: z.string().trim().min(2, 'Stall name is required').max(140),
          stallType: z.enum(['foods', 'accessories', 'others']),
          stallDescription: z.string().trim().max(400).optional().or(z.literal('')),
        })
        .optional(),
    })
    .default({}),
});

export type RegistrationSubmissionInput = z.infer<typeof RegistrationSubmissionSchema>;
