import type { MetadataRoute } from "next";
import { COLLECTIONS } from "@/lib/catalog";
import { fetchAllProducts } from "@/lib/catalog-server";

const BASE_URL = "https://themoodera.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await fetchAllProducts();

  const staticRoutes = [
    "",
    "/shop",
    "/christmas-jumpers",
    "/funny-christmas-jumpers",
    "/our-story",
    "/contact",
    "/faq",
    "/shipping",
    "/returns",
    "/size-guide",
    "/track-order",
    "/privacy-policy",
    "/terms-of-service",
  ];

  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified,
    changeFrequency: route === "" || route === "/shop" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/shop" ? 0.9 : 0.7,
  }));

  for (const col of COLLECTIONS) {
    entries.push({
      url: `${BASE_URL}/collections/${col.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const prod of products) {
    entries.push({
      url: `${BASE_URL}/products/${prod.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return entries;
}
