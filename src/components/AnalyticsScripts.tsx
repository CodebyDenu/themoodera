"use client";

import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { CONSENT_STORAGE_KEY } from "@/components/ConsentBanner";
import {
  captureAttributionParams,
  clearAttributionParams,
  flushPendingMetaEvents,
} from "@/lib/analytics";

function normalizeEnvId(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") {
    return undefined;
  }
  return trimmed;
}

export function AnalyticsScripts() {
  const [consented, setConsented] = useState(false);
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);

  const metaPixelId =
    normalizeEnvId(process.env.NEXT_PUBLIC_META_PIXEL_ID) ||
    "1213913094629451";
  const ga4Id = normalizeEnvId(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID);

  useEffect(() => {
    const check = () => {
      try {
        const granted = localStorage.getItem(CONSENT_STORAGE_KEY) === "granted";
        setConsented(granted);
        if (granted) {
          captureAttributionParams();
          if (typeof window.fbq === "function") {
            window.fbq("consent", "grant");
            flushPendingMetaEvents();
          }
        } else {
          clearAttributionParams();
          lastTrackedPathRef.current = null;
          if (typeof window.fbq === "function") {
            window.fbq("consent", "revoke");
          }
        }
      } catch {
        setConsented(false);
      }
    };
    check();
    window.addEventListener("tme-consent-change", check);
    window.addEventListener("tme-pixel-ready", flushPendingMetaEvents);
    return () => {
      window.removeEventListener("tme-consent-change", check);
      window.removeEventListener("tme-pixel-ready", flushPendingMetaEvents);
    };
  }, []);

  // Track client-side App Router navigation without duplicating initial PageView
  useEffect(() => {
    if (!consented) return;

    captureAttributionParams();

    if (lastTrackedPathRef.current === null) {
      lastTrackedPathRef.current = pathname;
      return;
    }

    if (lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname;
      if (typeof window.fbq === "function") {
        window.fbq("track", "PageView");
      }
      if (typeof window.gtag === "function") {
        window.gtag("event", "page_view", { page_path: pathname });
      }
    }
  }, [pathname, consented]);

  if (!consented) return null;

  return (
    <>
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            if(window._tmeMetaPixelId !== '${metaPixelId}'){
              fbq('consent', 'grant');
              fbq('init', '${metaPixelId}');
              window._tmeMetaPixelId = '${metaPixelId}';
              fbq('track', 'PageView');
              window.dispatchEvent(new Event('tme-pixel-ready'));
            }
          `}
        </Script>
      )}
      {ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${ga4Id}');
            `}
          </Script>
        </>
      )}
    </>
  );
}
