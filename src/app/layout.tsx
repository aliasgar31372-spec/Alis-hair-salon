import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionProvider } from "@/components/MotionPrimitives";
import { BUSINESS_INFO, SEO_KEYWORDS } from "@/lib/constants";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alishairsalon.ca";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ali's Hair Salon | Barber Shop in Scarborough Toronto",
    template: "%s | Ali's Hair Salon",
  },
  description:
    "Precision cuts, skin fades, beard grooming, and timeless men's styling at Ali's Hair Salon, 6415 Steeles Avenue East, Scarborough, ON. Book your appointment online.",
  keywords: SEO_KEYWORDS,
  openGraph: {
    type: "website",
    locale: "en_CA",
    url: siteUrl,
    siteName: BUSINESS_INFO.name,
    title: "Ali's Hair Salon — Precision Cuts. Timeless Confidence.",
    description:
      "Professional barbering and men's grooming in Scarborough, Toronto. Request your appointment online.",
    images: [
      {
        url: "/images/hero-barber.jpg",
        width: 1200,
        height: 675,
        alt: "Master barber performing a precision skin fade at Ali's Hair Salon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ali's Hair Salon | Barber Shop in Scarborough Toronto",
    description:
      "Precision cuts, skin fades, beard grooming, and men's styling on Steeles Avenue East in Scarborough.",
    images: ["/images/hero-barber.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  width: "device-width",
  initialScale: 1,
};

// LocalBusiness structured data — strictly factual, NO fake ratings or reviews
const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "BarberShop",
  name: BUSINESS_INFO.name,
  image: `${siteUrl}/images/hero-barber.jpg`,
  url: siteUrl,
  email: BUSINESS_INFO.email,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: BUSINESS_INFO.addressLine1,
    addressLocality: "Scarborough",
    addressRegion: "ON",
    postalCode: "M1X 0C7",
    addressCountry: "CA",
  },
  areaServed: ["Scarborough", "Toronto", "Markham"],
  hasMap: BUSINESS_INFO.mapsDirectionsUrl,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
      </head>
      <body className="font-sans bg-obsidian text-ivory min-h-screen antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
