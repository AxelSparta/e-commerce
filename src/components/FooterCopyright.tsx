"use client";

import { useEffect, useState } from "react";

export function FooterCopyright() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (!year) return <span>2026</span>; // Fallback to current year at build time or a safe default

  return <span>{year}</span>;
}
