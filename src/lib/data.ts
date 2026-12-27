import { prisma, isDatabaseConfigured } from "./prisma";
import {
  BUSINESS_INFO,
  DEFAULT_BUSINESS_HOURS,
  SEED_BARBERS,
  SEED_GALLERY,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
} from "./constants";

export async function getPublicServices() {
  if (!isDatabaseConfigured()) return SEED_SERVICES;
  try {
    const services = await prisma.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return services.length > 0 ? services : SEED_SERVICES;
  } catch {
    return SEED_SERVICES;
  }
}

export async function getPublicBarbers() {
  if (!isDatabaseConfigured()) return SEED_BARBERS;
  try {
    const barbers = await prisma.barber.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return barbers.length > 0 ? barbers : SEED_BARBERS;
  } catch {
    return SEED_BARBERS;
  }
}

export async function getPublicGallery() {
  if (!isDatabaseConfigured()) return SEED_GALLERY;
  try {
    const items = await prisma.galleryItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return items.length > 0 ? items : SEED_GALLERY;
  } catch {
    return SEED_GALLERY;
  }
}

export async function getPublicTestimonials() {
  if (!isDatabaseConfigured()) return SEED_TESTIMONIALS;
  try {
    const items = await prisma.testimonial.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
    });
    return items.length > 0 ? items : SEED_TESTIMONIALS;
  } catch {
    return SEED_TESTIMONIALS;
  }
}

export async function getBusinessSettings() {
  const fallback = {
    id: "default",
    businessName: BUSINESS_INFO.name,
    tagline: "Precision Cuts. Timeless Confidence.",
    addressLine1: BUSINESS_INFO.addressLine1,
    addressLine2: BUSINESS_INFO.addressLine2,
    country: BUSINESS_INFO.country,
    email: BUSINESS_INFO.email,
    phone: null as string | null,
    timezone: BUSINESS_INFO.timezone,
    mapsEmbedUrl: BUSINESS_INFO.mapsEmbedUrl,
    mapsDirectionsUrl: BUSINESS_INFO.mapsDirectionsUrl,
    hoursJson: DEFAULT_BUSINESS_HOURS,
  };
  if (!isDatabaseConfigured()) return fallback;
  try {
    const row = await prisma.businessSettings.findUnique({ where: { id: "default" } });
    return row ?? fallback;
  } catch {
    return fallback;
  }
}
