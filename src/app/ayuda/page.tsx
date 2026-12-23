import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ayuda | AXL Forge",
  description: "Preguntas frecuentes, garantía, términos y privacidad.",
};

const SECTIONS = [
  {
    id: "preguntas-frecuentes",
    title: "Preguntas frecuentes",
    items: [
      "¿Cómo pago? Con Mercado Pago: al finalizar la compra te llevamos a su sitio.",
      "¿Cómo sigo mi pedido? Desde tu perfil, en Mis Pedidos, vas a ver si está pendiente, pagado, enviado o cancelado.",
      "¿Reservan el stock? El stock se descuenta cuando se acredita el pago.",
      "¿Cómo sé si los componentes son compatibles? Armá tu PC filtra por socket y tipo de memoria. No controla medidas del gabinete ni potencia de la fuente.",
    ],
  },
  {
    id: "garantia",
    title: "Garantía y devoluciones",
    items: [
      "Para pedir un cambio o una devolución, escribinos con el número de pedido.",
      "Las devoluciones de dinero se hacen por Mercado Pago, al mismo medio con el que pagaste.",
    ],
  },
  {
    id: "terminos",
    title: "Términos de servicio",
    items: [
      "Los precios están en pesos argentinos y pueden cambiar sin aviso. Vale el precio del momento de la compra.",
      "Si un producto se queda sin stock después de tu pago, te contactamos para ofrecerte un cambio o la devolución.",
    ],
  },
  {
    id: "privacidad",
    title: "Política de privacidad",
    items: [
      "Guardamos tu nombre, email, direcciones y pedidos para poder venderte y enviarte los productos.",
      "El inicio de sesión lo gestiona Clerk y los pagos, Mercado Pago. No guardamos los datos de tu tarjeta.",
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Ayuda</h1>
      <div className="space-y-12">
        {SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="text-xl font-bold mb-4">{section.title}</h2>
            <ul className="space-y-3 text-muted-foreground list-disc pl-5">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
