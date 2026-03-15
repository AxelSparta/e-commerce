import Image from "next/image";
import { notFound } from "next/navigation";
import { productService } from "@/services/product.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, ShieldCheck, Truck, RefreshCcw, Star } from "lucide-react";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await productService.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const mainImage = product.images.find(img => img.isMain) || product.images[0];

  return (
    <div className="min-h-screen bg-muted/10 pb-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Gallery Section */}
          <div className="space-y-6">
            <div className="aspect-square relative rounded-3xl overflow-hidden bg-white border border-border/50 shadow-xl group">
              <Image
                src={mainImage?.imageUrl || "/placeholder.jpg"}
                alt={product.name}
                fill
                unoptimized
                className="object-contain p-8 transition-transform duration-700 group-hover:scale-105"
              />
              <Badge className="absolute top-6 left-6 bg-principal text-white px-4 py-1.5 rounded-full text-xs font-black shadow-lg">
                NUEVO
              </Badge>
            </div>
            
            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image) => (
                <div 
                  key={image.id} 
                  className={`aspect-square relative rounded-xl overflow-hidden bg-white border cursor-pointer hover:border-principal transition-all ${image.isMain ? 'border-principal ring-2 ring-principal/10' : 'border-border/50'}`}
                >
                  <Image
                    src={image.imageUrl}
                    alt={product.name}
                    fill
                    unoptimized
                    className="object-contain p-2"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Info Section */}
          <div className="flex flex-col">
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest text-principal border-principal/20 bg-principal/5">
                  {product.category?.name || "Componente"}
                </Badge>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-xs text-muted-foreground ml-1 font-bold">(24 reseñas)</span>
                </div>
              </div>
              <h1 className="text-4xl lg:text-5xl font-black tracking-tighter mb-4 leading-none">{product.name}</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {product.description || "Potencia tu setup con los mejores componentes del mercado. Rendimiento garantizado para gaming y productividad profesional."}
              </p>
            </div>

            <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-sm mb-8">
              <div className="flex items-end gap-3 mb-6">
                <span className="text-5xl font-black text-principal tracking-tighter">
                  ${Number(product.price).toLocaleString('es-ES')}
                </span>
                <span className="text-xl text-muted-foreground line-through mb-1">
                  ${(Number(product.price) * 1.2).toLocaleString('es-ES')}
                </span>
                <Badge className="mb-2 bg-green-500/10 text-green-600 border-none font-bold">
                  -20%
                </Badge>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button size="lg" className="flex-1 h-16 rounded-2xl bg-principal hover:bg-principal/90 text-lg font-black shadow-xl shadow-principal/20 group">
                  <ShoppingCart className="mr-3 w-6 h-6 group-hover:scale-110 transition-transform" />
                  AÑADIR AL CARRITO
                </Button>
                <Button size="lg" variant="outline" className="h-16 w-16 rounded-2xl border-border/50 hover:bg-muted p-0">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-label="Agregar a favoritos" aria-hidden="false" role="img">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </Button>
              </div>

              <Separator className="mb-6 opacity-50" />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <Truck className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Envío Gratis</p>
                    <p className="text-xs font-bold">En 24/48 horas</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Garantía</p>
                    <p className="text-xs font-bold">3 años oficial</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <RefreshCcw className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Devolución</p>
                    <p className="text-xs font-bold">30 días gratis</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-2xl border border-border/30">
                <div className={`w-3 h-3 rounded-full ${product.stock > 0 ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                <span className="text-sm font-bold">
                  {product.stock > 0 ? `${product.stock} unidades en stock` : 'Agotado temporalmente'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications Section */}
        <div className="mt-24">
          <h2 className="text-3xl font-black mb-12 tracking-tight flex items-center gap-4">
            Especificaciones Técnicas
            <div className="h-1 flex-1 bg-muted rounded-full overflow-hidden">
              <div className="h-full w-24 bg-principal" />
            </div>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { label: "Marca", value: "Premium Forge" },
              { label: "Modelo", value: product.name.split(' ').slice(-1)[0] },
              { label: "Categoría", value: product.category?.name || "Hardware" },
              { label: "Disponibilidad", value: "Inmediata" },
              { label: "Garantía", value: "3 Años" },
              { label: "Código", value: product.id.slice(0, 8).toUpperCase() },
            ].map((spec) => (
              <div key={spec.label} className="p-6 bg-card rounded-2xl border border-border/50 shadow-sm hover:border-principal/30 transition-all group">
                <p className="text-[10px] uppercase font-black text-muted-foreground mb-1 tracking-widest group-hover:text-principal transition-colors">{spec.label}</p>
                <p className="text-lg font-bold">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  const products = await productService.getProducts();
  return products.map((product) => ({
    slug: product.slug,
  }));
}
