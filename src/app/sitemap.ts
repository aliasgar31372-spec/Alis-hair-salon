import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alishairsalon.ca";
  const routes = [
    "",
    "/about",
    "/services",
    "/barbers",
    "/gallery",
    "/testimonials",
    "/book",
    "/contact",
    "/privacy",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" || route === "/book" ? 1 : 0.8,
  }));
}
