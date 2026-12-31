import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ayuda | AXL Forge",
  description: "Preguntas frecuentes, garantía, términos y privacidad.",
};

const SECTIONS = [
  {
    id: "demo",
    title: "Cómo probar la demo",
    items: [
      "AXL Forge es un proyecto de portfolio: no se cobra dinero real ni se envían productos. Los precios y el stock son de referencia.",
      "Podés recorrer el catálogo y Armá tu PC sin cuenta. Para comprar, guardar favoritos u opinar hay que registrarse.",
      "Para probar el pago, abrí la tienda en una ventana de incógnito y entrá a Mercado Pago con el comprador de prueba. Pedile el usuario y la contraseña al autor del proyecto.",
      "No uses tu cuenta ni tus tarjetas reales. Los datos de la tarjeta de prueba aparecen en el último paso de la compra.",
      "Usá una dirección inventada al finalizar la compra.",
    ],
  },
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
      "Como es una demo, no hay productos que cambiar ni dinero que devolver.",
      "En una tienda real, el dinero volvería por Mercado Pago al mismo medio con el que pagaste.",
    ],
  },
  {
    id: "terminos",
    title: "Términos de servicio",
    items: [
      "Los precios están en pesos argentinos y pueden cambiar sin aviso. Vale el precio del momento de la compra.",
      "Si un producto se queda sin stock después de tu pago, el pedido queda marcado para que el administrador lo revise.",
    ],
  },
  {
    id: "privacidad",
    title: "Política de privacidad",
    items: [
      "Guardamos tu nombre, email, direcciones y pedidos para que la demo funcione.",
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
