/** Pasos de "Armá tu PC". `slug` es el de la categoría del catálogo. */
export const PC_BUILDER_STEPS = [
  { slug: "procesadores", label: "Procesador" },
  { slug: "mothers", label: "Motherboard" },
  { slug: "memorias-ram", label: "Memoria RAM" },
  { slug: "placas-de-video", label: "Placa de video" },
  { slug: "almacenamiento", label: "Almacenamiento" },
  { slug: "refrigeracion", label: "Refrigeración" },
  { slug: "fuentes", label: "Fuente" },
  { slug: "gabinetes", label: "Gabinete" },
] as const;

export type PcBuilderSlug = (typeof PC_BUILDER_STEPS)[number]["slug"];

export interface PcPart {
  id: string;
  name: string;
  price: number;
  imageUrl: string | null;
  socket: string | null;
  memoryType: string | null;
}

export type PcSelection = Partial<Record<PcBuilderSlug, PcPart>>;

/** Si falta el dato en alguno de los dos no se puede afirmar que choquen. */
function matches(a?: string | null, b?: string | null) {
  return !a || !b || a === b;
}

/**
 * Compatibilidad de una pieza con lo ya elegido: procesador y mother comparten
 * socket; memoria, mother y procesador, el tipo de memoria.
 */
export function isCompatible(
  slug: PcBuilderSlug,
  part: Pick<PcPart, "socket" | "memoryType">,
  selection: PcSelection,
) {
  const cpu = selection.procesadores;
  const board = selection.mothers;
  const memory = selection["memorias-ram"];

  switch (slug) {
    case "procesadores":
      return (
        matches(part.socket, board?.socket) &&
        matches(part.memoryType, board?.memoryType) &&
        matches(part.memoryType, memory?.memoryType)
      );
    case "mothers":
      return (
        matches(part.socket, cpu?.socket) &&
        matches(part.memoryType, cpu?.memoryType) &&
        matches(part.memoryType, memory?.memoryType)
      );
    case "memorias-ram":
      return (
        matches(part.memoryType, board?.memoryType) &&
        matches(part.memoryType, cpu?.memoryType)
      );
    default:
      return true;
  }
}
