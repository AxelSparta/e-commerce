import Link from "next/link";
import { ControllerLogo } from "@/components/icons/Controller";
import { Mail, MapPin, Phone } from "lucide-react";
import { FooterCopyright } from "./FooterCopyright";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border/40 pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand & Mission */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2 group w-fit">
              <div className="text-principal">
                <ControllerLogo className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-black tracking-tight bg-linear-to-r from-principal to-principal/70 bg-clip-text text-transparent">
                AXL Forge
              </h2>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Forjando el futuro del hardware. Proveemos los componentes más
              potentes para entusiastas del gaming y profesionales de la
              productividad.
            </p>
          </div>

          {/* Shop Categories */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-foreground mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-principal" />
              Categorías
            </h3>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/products?category=Procesadores"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Procesadores
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Placas%20de%20Video"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Placas de Video
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Mothers"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Mothers
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Almacenamiento"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Almacenamiento
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=Memorias%20RAM"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Memorias RAM
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-foreground mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-principal" />
              Soporte
            </h3>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/profile/orders"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Estado de mi Pedido
                </Link>
              </li>
              <li>
                <Link
                  href="/ayuda#garantia"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Garantía y Devoluciones
                </Link>
              </li>
              <li>
                <Link
                  href="/ayuda#preguntas-frecuentes"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Preguntas Frecuentes
                </Link>
              </li>
              <li>
                <Link
                  href="/ayuda#terminos"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Términos de Servicio
                </Link>
              </li>
              <li>
                <Link
                  href="/ayuda#privacidad"
                  className="text-sm text-muted-foreground hover:text-principal transition-colors"
                >
                  Política de Privacidad
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-foreground mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-principal" />
              Contacto
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-principal mt-0.5" />
                <span className="text-sm text-muted-foreground">
                  Tech Plaza 101, Silicio Valley, CA 94043
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-principal" />
                <span className="text-sm text-muted-foreground">
                  +34 900 123 456
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-principal" />
                <span className="text-sm text-muted-foreground">
                  contacto@axlforge.com
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/20 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              © <FooterCopyright /> AXL Forge. Todos los derechos reservados.
            </p>
            <p className="text-[10px] text-muted-foreground/50 font-mono">
              Construido con Next.js 16, Prisma & Clerk.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
              <span className="text-[10px] font-black tracking-widest border border-border px-2 py-1 rounded">
                VISA
              </span>
              <span className="text-[10px] font-black tracking-widest border border-border px-2 py-1 rounded">
                MASTERCARD
              </span>
              <span className="text-[10px] font-black tracking-widest border border-border px-2 py-1 rounded">
                MERCADO PAGO
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
