import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const bookingRequestSchema = z.object({
  fullName: z.string().min(2, "Full name is required.").max(120),
  email: z.string().email("Please enter a valid email address.").max(160),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number.")
    .max(30)
    .regex(/^[+\d\s\-().]+$/, "Please enter a valid phone number."),
  serviceId: z.string().min(1, "Please select a service."),
  barberId: z.string().optional().nullable(),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid appointment date."),
  preferredTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Please choose a valid appointment time."),
  instructions: z.string().max(1000).optional().nullable(),
  contactConsent: z.literal(true, {
    errorMap: () => ({
      message: "Consent to be contacted regarding your booking request is required.",
    }),
  }),
  marketingOptIn: z.boolean().optional().default(false),
  idempotencyKey: z.string().max(100).optional(),
  website: z.string().max(0).optional(), // Honeypot spam trap
});

export const leadSubmissionSchema = z.object({
  fullName: z.string().min(2, "Name is required.").max(120),
  email: z.string().email("Valid email is required.").max(160),
  phone: z.string().max(30).optional().nullable(),
  requestedService: z.string().max(120).optional().nullable(),
  preferredBarber: z.string().max(120).optional().nullable(),
  preferredDate: z.string().max(40).optional().nullable(),
  preferredTime: z.string().max(40).optional().nullable(),
  message: z.string().max(2000).optional().nullable(),
  source: z.string().max(60).optional().default("website"),
  contactConsent: z.literal(true, {
    errorMap: () => ({ message: "Contact consent is required." }),
  }),
  marketingOptIn: z.boolean().optional().default(false),
  website: z.string().max(0).optional(), // Honeypot
});

export const contactFormSchema = z.object({
  fullName: z.string().min(2, "Full name is required.").max(120),
  email: z.string().email("Valid email is required.").max(160),
  phone: z.string().max(30).optional().nullable(),
  subject: z.string().min(2, "Subject is required.").max(140),
  message: z.string().min(10, "Please share at least 10 characters.").max(2000),
  contactConsent: z.literal(true, {
    errorMap: () => ({ message: "Contact consent is required." }),
  }),
  marketingOptIn: z.boolean().optional().default(false),
  website: z.string().max(0).optional(), // Honeypot
});

export const serviceSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(80).optional(),
  shortDescription: z.string().min(5).max(320),
  description: z.string().max(1500).optional().nullable(),
  durationMinutes: z.coerce.number().int().min(10).max(240),
  priceCents: z.coerce.number().int().min(0).max(100000).optional().nullable(),
  priceLabel: z.string().max(120).optional().default("Price TBD — Owner to confirm"),
  isPlaceholderPrice: z.boolean().optional().default(true),
  category: z.string().max(60).optional().default("Grooming"),
  imageUrl: z.string().min(1).max(500),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const barberSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(80).optional(),
  title: z.string().min(2).max(120),
  specialization: z.string().min(2).max(200),
  experienceLabel: z.string().min(1).max(120),
  bio: z.string().min(10).max(1200),
  imageUrl: z.string().min(1).max(500),
  isPlaceholder: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
  availability: z.record(z.any()).optional().nullable(),
});

export const testimonialSubmitSchema = z.object({
  displayName: z.string().min(2, "Display name is required.").max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(12, "Please write at least 12 characters.").max(1000),
  website: z.string().max(0).optional(),
});

export const galleryItemSchema = z.object({
  title: z.string().min(2).max(120),
  category: z.enum([
    "SKIN_FADES",
    "CLASSIC_HAIRCUTS",
    "BEARD_GROOMING",
    "TRANSFORMATIONS",
    "BARBER_WORK",
    "SALON_INTERIOR",
  ]),
  imageUrl: z.string().min(1).max(500),
  altText: z.string().min(4).max(240),
  featured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const businessSettingsSchema = z.object({
  businessName: z.string().min(2).max(120),
  tagline: z.string().min(2).max(200),
  addressLine1: z.string().min(2).max(200),
  addressLine2: z.string().min(2).max(200),
  country: z.string().min(2).max(100),
  email: z.string().email().max(160),
  phone: z.string().max(40).optional().nullable(),
  mapsEmbedUrl: z.string().max(1000).optional(),
  mapsDirectionsUrl: z.string().max(1000).optional(),
  hoursJson: z.array(
    z.object({
      day: z.string(),
      status: z.string(),
      open: z.string().optional(),
      close: z.string().optional(),
    })
  ),
});
