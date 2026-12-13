import { z } from 'zod';

z.config({ jitless: true });

export const INQUIRY_CATEGORY_VALUES = ['general', 'partnerships', 'media', 'careers'] as const;

export type InquiryCategory = (typeof INQUIRY_CATEGORY_VALUES)[number];

export interface InquiryCategoryOption {
  readonly value: InquiryCategory;
  readonly label: string;
  readonly description: string;
}

export const INQUIRY_CATEGORIES: readonly InquiryCategoryOption[] = [
  {
    value: 'general',
    label: 'General Enquiry',
    description: 'Questions about INKAA, our work on land, or our public research posture.',
  },
  {
    value: 'partnerships',
    label: 'Partnerships',
    description: 'Institutional, academic, and industrial collaboration enquiries.',
  },
  {
    value: 'media',
    label: 'Media',
    description: 'Press, editorial, and verified brand asset enquiries.',
  },
  {
    value: 'careers',
    label: 'Careers',
    description: 'Expressions of interest from engineers, researchers, and builders.',
  },
] as const;

export const contactFormSchema = z.object({
  category: z.enum(INQUIRY_CATEGORY_VALUES, {
    message: 'Please choose an enquiry category.',
  }),
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(120, 'Please keep your name within 120 characters.'),
  organisation: z
    .string()
    .trim()
    .max(140, 'Please keep your organisation name within 140 characters.')
    .optional()
    .or(z.literal('')),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .pipe(z.email('Please enter a valid email address.')),
  message: z
    .string()
    .trim()
    .min(20, 'Please enter at least 20 characters describing your enquiry.')
    .max(2500, 'Please keep your message within 2,500 characters.'),
  website: z.string().optional().default(''),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export type ContactFieldName = 'category' | 'name' | 'organisation' | 'email' | 'message';

export type ContactFieldErrors = Partial<Record<ContactFieldName, string>>;
