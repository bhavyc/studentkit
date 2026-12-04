"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageView } from "@/lib/analytics";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === lastTrackedRef.current) return;
    lastTrackedRef.current = pathname;
    trackPageView(pathname);
  }, [pathname]);

  return null;
}
