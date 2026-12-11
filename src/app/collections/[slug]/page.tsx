import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { COLLECTIONS } from "@/lib/catalog";
import { fetchCollectionProducts } from "@/lib/catalog-server";
import { buildBreadcrumbJsonLd, buildCollectionJsonLd } from "@/lib/seo";

export async function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const col = COLLECTIONS.find((c) => c.slug === slug);
  const title =
    slug === "the-christmas-era"
      ? "The Christmas Era | Holiday Clothing | The Mood Era"
      : col
        ? `${col.name} | The Mood Era`
        : "Collection | The Mood Era";
  const description =
    col?.description ?? "Seasonal unisex collection by The Mood Era.";
  const image = col?.campaignImage || "/og-image.png";

  return {
    title,
    description,
    alternates: { canonical: `/collections/${slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      images: [{ url: image, alt: col?.name ?? "The Mood Era Collection" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { collection, products, isLive } = await fetchCollectionProducts(slug);

  if (!collection) {
    notFound();
  }

  const collectionJsonLd = buildCollectionJsonLd(
    collection.name,
    collection.description,
    `/collections/${collection.slug}`,
    products
  );
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shop All", path: "/shop" },
    { name: collection.name, path: `/collections/${collection.slug}` },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([collectionJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Compact Split Editorial Campaign Intro — Keeps Products Near Fold */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pt-8 sm:pt-12 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
                {collection.eyebrow}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl leading-[1.02] tracking-[-0.015em] mb-3">
                {collection.name}
              </h1>
              <p className="text-[14px] leading-relaxed text-ink-black/75 max-w-xl">
                {collection.description}
              </p>
            </div>

            {collection.campaignImage && (
              <div className="lg:col-span-5 relative aspect-[16/7] w-full overflow-hidden bg-soft-grey">
                <Image
                  src={collection.campaignImage}
                  alt={collection.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-[center_28%]"
                />
              </div>
            )}
          </div>
        </section>

        <CatalogBrowser
          products={products}
          activeCollectionSlug={collection.slug}
          isLive={isLive}
        />
      </main>

      <Footer />
    </div>
  );
}
