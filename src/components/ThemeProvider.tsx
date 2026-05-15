"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  // Prevent hydration mismatch by rendering children only on the client
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <NextThemesProvider {...props}>
      {/* Render children only after mount to avoid SSR/CSR mismatch */}
      {mounted ? children : null}
    </NextThemesProvider>
  );
}
