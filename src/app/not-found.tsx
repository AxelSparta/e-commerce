"use client";

import { Home } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center">
      <div className="space-y-6 max-w-md">
        <div className="space-y-2">
          <h1 className="text-7xl font-bold text-principal">404</h1>
          <h2 className="text-xl font-semibold">Página no encontrada</h2>
          <p className="text-muted-foreground">
            La página que estás buscando no existe o fue movida.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center px-4 py-2 text-white rounded-md bg-principal hover:bg-principal/90"
        >
          <Home className="size-4 mr-2" />
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
