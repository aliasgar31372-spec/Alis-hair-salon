import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { GalleryClient } from "@/components/GalleryClient";
import { getPublicGallery } from "@/lib/data";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse skin fades, classic haircuts, beard grooming, transformations, and studio work from Ali's Hair Salon in Scarborough.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await getPublicGallery();

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Visual Archive"
          title="Craft in Every Frame"
          description="Filter through skin fades, classic cuts, beard sculpting, barbering craft, and salon moments. Select any frame to inspect in detail."
          backgroundImage="/images/service-skin-fade.jpg"
        />

        <section className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-8">
          <GalleryClient items={items} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
