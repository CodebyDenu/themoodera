import type { Metadata } from "next";
import { AdFunnelExplorerClient } from "@/components/AdFunnelExplorerClient";

export const metadata: Metadata = {
  title: "Ad Funnel Explorer — The Mood Era",
  robots: { index: false, follow: false },
};

export default function AdFunnelExplorerPage() {
  return <AdFunnelExplorerClient />;
}
