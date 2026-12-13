import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { fetchAllProducts, fetchProductBySlug } from "@/lib/catalog-server";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo";

export async function generateStaticParams() {
  const { products } = await fetchAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await fetchProductBySlug(slug);
  const isDachshund = slug === "little-festive-sausage-christmas-crewneck";
  const title = isDachshund
    ? "Little Festive Sausage — Dachshund Christmas Sweatshirt | The Mood Era"
    : product
      ? `${product.name} | The Mood Era`
      : "Product | The Mood Era";
  const description = isDachshund
    ? "Unisex dachshund Christmas sweatshirt in crimson midweight fleece. A cosy printed alternative to knitted sausage dog Christmas jumpers, priced in GBP and made to order."
    : product?.shortIntro ?? "Editorial unisex apparel by The Mood Era.";
  const primaryImage = product?.images?.[0]?.url;

  return {
    title,
    description,
    alternates: { canonical: `/products/${slug}` },
    openGraph: primaryImage
      ? {
          type: "website",
          title,
          description,
          images: [{ url: primaryImage, alt: product?.name }],
        }
      : undefined,
    twitter: primaryImage
      ? {
          card: "summary_large_image",
          title,
          description,
          images: [primaryImage],
        }
      : undefined,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, related, isLive } = await fetchProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const productJsonLd = buildProductJsonLd(product);
  const collectionSlug = product.collectionSlugs[0] || "the-christmas-era";
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shop All", path: "/shop" },
    { name: product.collectionLabel, path: `/collections/${collectionSlug}` },
    { name: product.name, path: `/products/${product.slug}` },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([productJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />
      <main className="flex-1">
        <ProductDetailClient
          product={product}
          relatedProducts={related}
          isLive={isLive}
        />
      </main>
      <Footer />
    </div>
  );
}
