import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartPageClient } from "@/components/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Bag — The Mood Era",
  description: "Review your selected pieces and proceed to checkout.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <Navbar />
      <main className="flex-1">
        <CartPageClient />
      </main>
      <Footer />
    </div>
  );
}
