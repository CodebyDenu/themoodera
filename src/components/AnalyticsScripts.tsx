"use client";

import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { CONSENT_STORAGE_KEY } from "@/components/ConsentBanner";
import {
  captureAttributionParams,
  captureLandingUtms,
  clearAttributionParams,
  ensureGtagStub,
  flushPendingMetaEvents,
  getAttributedPageLocation,
  recordAdFunnelStep,
} from "@/lib/analytics";
import { safeLocalGet } from "@/lib/storage";

function normalizeEnvId(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") {
    return undefined;
  }
  return trimmed;
}

const GTM_GA4_CONTAINER = "GTM-MFXVQQPW";
const GTM_ADS_CONTAINER = "GTM-55W2WFP9";
const DEFAULT_GA4_ID = "G-0LVM4ZG1KL";
const DEFAULT_GOOGLE_ADS_ID = "AW-18631034256";

export function AnalyticsScripts() {
  const [consented, setConsented] = useState(false);
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);
  const lastFunnelPathRef = useRef<string | null>(null);

  const metaPixelId =
    normalizeEnvId(process.env.NEXT_PUBLIC_META_PIXEL_ID) ||
    "1213913094629451";
  const ga4Id =
    normalizeEnvId(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID) ||
    DEFAULT_GA4_ID;

  useEffect(() => {
    const gtag = ensureGtagStub();
    captureLandingUtms();

    const applyConsentState = () => {
      try {
        const granted = safeLocalGet(CONSENT_STORAGE_KEY) === "granted";

        if (!window._tmeConsentDefaultSet) {
          gtag("consent", "default", {
            analytics_storage: granted ? "granted" : "denied",
            ad_storage: granted ? "granted" : "denied",
            ad_user_data: granted ? "granted" : "denied",
            ad_personalization: granted ? "granted" : "denied",
            wait_for_update: 500,
          });
          window._tmeConsentDefaultSet = true;
        } else {
          gtag("consent", "update", {
            analytics_storage: granted ? "granted" : "denied",
            ad_storage: granted ? "granted" : "denied",
            ad_user_data: granted ? "granted" : "denied",
            ad_personalization: granted ? "granted" : "denied",
          });
        }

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

    applyConsentState();
    window.addEventListener("tme-consent-change", applyConsentState);
    window.addEventListener("tme-pixel-ready", flushPendingMetaEvents);
    return () => {
      window.removeEventListener("tme-consent-change", applyConsentState);
      window.removeEventListener("tme-pixel-ready", flushPendingMetaEvents);
    };
  }, []);

  // Record paid ad click PageViews + real time-on-site heartbeats for funnel explorer
  useEffect(() => {
    captureLandingUtms();
    if (lastFunnelPathRef.current !== pathname) {
      lastFunnelPathRef.current = pathname;
      recordAdFunnelStep({ eventName: "PageView", pagePath: pathname });
    }
  }, [pathname]);

  useEffect(() => {
    let beats = 0;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible" && beats < 40) {
        beats += 1;
        recordAdFunnelStep({ eventName: "Heartbeat" });
      }
    }, 15000);

    const handleLeave = () => {
      recordAdFunnelStep({ eventName: "Heartbeat" });
    };
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        handleLeave();
      }
    };

    window.addEventListener("pagehide", handleLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener("pagehide", handleLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Track client-side App Router navigation without duplicating initial page_view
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
      const gtag = ensureGtagStub();
      gtag("event", "page_view", {
        page_path: pathname,
        page_location: getAttributedPageLocation(),
        page_title: document.title,
      });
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

      {/* Verified Google Tag Containers: GA4 (GTM-MFXVQQPW -> G-0LVM4ZG1KL) & Google Ads (GTM-55W2WFP9 -> AW-18631034256) */}
      <Script
        id="gtm-ga4"
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_GA4_CONTAINER}`}
        strategy="afterInteractive"
      />
      <Script
        id="gtm-ads"
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ADS_CONTAINER}`}
        strategy="afterInteractive"
      />
      <Script id="google-tag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function _tmeGtag(){window.dataLayer.push(arguments);}
          if (typeof window.gtag !== 'function') {
            window.gtag = _tmeGtag;
          }
          if(!window._tmeGoogleTagConfigured){
            window._tmeGoogleTagConfigured = true;
            var isDebugMode = false;
            try {
              var sp = new URLSearchParams(window.location.search);
              if (sp.get('ga_debug') === '1') {
                sessionStorage.setItem('tme_ga_debug', '1');
              } else if (sp.get('ga_debug') === '0') {
                sessionStorage.removeItem('tme_ga_debug');
              }
              isDebugMode =
                window.location.pathname.indexOf('/sandbox') === 0 ||
                sessionStorage.getItem('tme_ga_debug') === '1';
            } catch (e) {}
            window.gtag('js', new Date());
            if (isDebugMode) {
              window.gtag('set', 'debug_mode', true);
            }
            window.gtag('config', '${ga4Id}', {
              send_page_view: false,
              debug_mode: isDebugMode,
              linker: { domains: ['themoodera.com', 'checkout.themoodera.com'] }
            });
            window.gtag('config', '${DEFAULT_GOOGLE_ADS_ID}', {
              linker: { domains: ['themoodera.com', 'checkout.themoodera.com'] }
            });
            window.gtag('event', 'page_view', {
              page_path: window.location.pathname,
              page_location: ${JSON.stringify(typeof window !== "undefined" ? getAttributedPageLocation() : "")} || window.location.href,
              page_title: document.title,
              debug_mode: isDebugMode
            });
          }
        `}
      </Script>
    </>
  );
}
