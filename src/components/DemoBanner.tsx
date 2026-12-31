import Link from "next/link";

/** Aviso permanente: la tienda publicada es una demo de portfolio. */
export function DemoBanner() {
  return (
    <p className="border-b border-principal/30 bg-principal/10 px-4 py-2 text-center text-xs">
      <strong>Tienda de demostración.</strong> Los pagos son de prueba y no se
      envían productos.{" "}
      <Link
        href="/ayuda#demo"
        className="font-bold underline underline-offset-2 hover:text-principal"
      >
        Cómo probarla
      </Link>
    </p>
  );
}
