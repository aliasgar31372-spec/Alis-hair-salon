import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  BUSINESS_INFO,
  DEFAULT_BUSINESS_HOURS,
  SEED_BARBERS,
  SEED_GALLERY,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
} from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Ali's Hair Salon database...");

  // 1. Admin owner account (uses env variables; change password immediately in production)
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || BUSINESS_INFO.email).toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ChangeMeNow!2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Salon Owner",
      passwordHash,
      role: "OWNER",
      active: true,
    },
  });

  // 2. Business Settings
  await prisma.businessSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: BUSINESS_INFO.name,
      tagline: "Precision Cuts. Timeless Confidence.",
      addressLine1: BUSINESS_INFO.addressLine1,
      addressLine2: BUSINESS_INFO.addressLine2,
      country: BUSINESS_INFO.country,
      email: BUSINESS_INFO.email,
      phone: null,
      timezone: BUSINESS_INFO.timezone,
      mapsEmbedUrl: BUSINESS_INFO.mapsEmbedUrl,
      mapsDirectionsUrl: BUSINESS_INFO.mapsDirectionsUrl,
      hoursJson: DEFAULT_BUSINESS_HOURS,
    },
  });

  // 3. Services (editable placeholder prices — owner must approve actual prices)
  for (const svc of SEED_SERVICES) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: {
        slug: svc.slug,
        name: svc.name,
        shortDescription: svc.shortDescription,
        description: svc.description,
        durationMinutes: svc.durationMinutes,
        priceCents: svc.priceCents,
        priceLabel: svc.priceLabel,
        isPlaceholderPrice: svc.isPlaceholderPrice,
        category: svc.category,
        imageUrl: svc.imageUrl,
        featured: svc.featured,
        active: svc.active,
        sortOrder: svc.sortOrder,
      },
    });
  }

  // 4. Barbers (development placeholders supporting 5–10 employees)
  for (const b of SEED_BARBERS) {
    await prisma.barber.upsert({
      where: { slug: b.slug },
      update: {},
      create: {
        slug: b.slug,
        name: b.name,
        title: b.title,
        specialization: b.specialization,
        experienceLabel: b.experienceLabel,
        bio: b.bio,
        imageUrl: b.imageUrl,
        isPlaceholder: b.isPlaceholder,
        featured: b.featured,
        active: b.active,
        sortOrder: b.sortOrder,
        availability: b.availability,
      },
    });
  }

  // 5. Gallery (initial curated items)
  const existingGalleryCount = await prisma.galleryItem.count();
  if (existingGalleryCount === 0) {
    for (const item of SEED_GALLERY) {
      await prisma.galleryItem.create({
        data: {
          title: item.title,
          category: item.category,
          imageUrl: item.imageUrl,
          altText: item.altText,
          featured: item.featured,
          sortOrder: item.sortOrder,
        },
      });
    }
  }

  // 6. Testimonials (clearly marked as development placeholders)
  const existingTestimonialsCount = await prisma.testimonial.count();
  if (existingTestimonialsCount === 0) {
    for (const t of SEED_TESTIMONIALS) {
      await prisma.testimonial.create({
        data: {
          displayName: t.displayName,
          rating: t.rating,
          comment: t.comment,
          reviewDate: t.reviewDate,
          imageUrl: t.imageUrl,
          isPlaceholder: t.isPlaceholder,
          status: t.status,
        },
      });
    }
  }

  console.log("Seed complete! Remember to update ADMIN_SEED_PASSWORD, prices, staff names, and business hours.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
