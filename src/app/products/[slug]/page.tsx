import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { productService } from "@/services/product.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Star,
  Package,
  Tag,
  Clock,
  CheckCircle2,
  XCircle,
  Heart,
} from "lucide-react";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { ProductJsonLd } from "@/components/products/ProductJsonLd";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await productService.getProductBySlug(slug);

  if (!product) return {};

  return {
    title: `${product.name} | AXL Forge`,
    description:
      product.description?.slice(0, 160) ||
      `Compra ${product.name} al mejor precio. Envío rápido.`,
    openGraph: {
      title: `${product.name} | AXL Forge`,
      description:
        product.description?.slice(0, 160) ||
        `Compra ${product.name} al mejor precio.`,
      images: product.images[0]?.imageUrl
        ? [{ url: product.images[0].imageUrl }]
        : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await productService.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Ensure plain object for serializability
  const serializedProduct = {
    ...product,
    price: Number(product.price),
    variants: product.variants.map((v) => ({
      ...v,
      price: v.price ? Number(v.price) : null,
    })),
  };

  const mainImage =
    serializedProduct.images.find((img) => img.isMain) ||
    serializedProduct.images[0];
  const reviewsCount = serializedProduct.reviews.length;
  const averageRating =
    reviewsCount > 0
      ? serializedProduct.reviews.reduce((acc, rev) => acc + rev.rating, 0) /
        reviewsCount
      : 0;

  return (
    <>
      <ProductJsonLd
        name={serializedProduct.name}
        description={serializedProduct.description}
        price={serializedProduct.price}
        imageUrl={mainImage?.imageUrl}
        slug={slug}
        stock={serializedProduct.stock}
        categoryName={serializedProduct.category?.name}
      />
      <div className="min-h-screen bg-background pb-20">
        <div className="container mx-auto px-4 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            {/* Gallery Section */}
            <div className="space-y-6 w-full max-w-md mx-auto lg:mx-0">
              <div className="aspect-square relative rounded-2xl overflow-hidden bg-white border border-border shadow-sm group">
                {mainImage?.imageUrl ? (
                  <Image
                    src={mainImage.imageUrl}
                    alt={serializedProduct.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-8 transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm text-muted-foreground/60 font-medium select-none">
                      Sin imagen
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {serializedProduct.images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-4">
                  {serializedProduct.images.map((image) => (
                    <div
                      key={image.id}
                      className={`aspect-square relative rounded-xl overflow-hidden bg-white border cursor-pointer hover:border-principal transition-all ${image.isMain ? "border-principal ring-2 ring-principal/10" : "border-border"}`}
                    >
                      <Image
                        src={image.imageUrl}
                        alt={serializedProduct.name}
                        fill
                        sizes="(max-width: 1024px) 25vw, 10vw"
                        className="object-contain p-2"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Info Section */}
            <div className="flex flex-col">
              <div className="mb-6">
                {serializedProduct.category && (
                  <Badge
                    variant="secondary"
                    className="mb-4 rounded-full px-3 py-1 text-xs font-medium"
                  >
                    {serializedProduct.category.name}
                  </Badge>
                )}

                <h1 className="text-3xl lg:text-4xl font-bold tracking-tight mb-3">
                  {serializedProduct.name}
                </h1>

                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="flex items-center gap-1"
                    role="img"
                    aria-label={`Valoración: ${averageRating > 0 ? `${averageRating.toFixed(1)} de 5 estrellas` : "Sin valoraciones"}`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={`star-avg-${star}`}
                        aria-hidden="true"
                        className={`w-4 h-4 ${star <= Math.round(averageRating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`}
                      />
                    ))}
                    <span className="text-sm font-medium ml-1">
                      {averageRating > 0
                        ? averageRating.toFixed(1)
                        : "Sin valoraciones"}
                    </span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-sm text-muted-foreground">
                    {reviewsCount} {reviewsCount === 1 ? "reseña" : "reseñas"}
                  </span>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-bold tracking-tight text-principal">
                    ${serializedProduct.price.toLocaleString("es-ES")}
                  </span>
                </div>

                <p className="text-muted-foreground text-lg leading-relaxed mb-8 whitespace-pre-line">
                  {serializedProduct.description ||
                    "Sin descripción disponible para este producto."}
                </p>
              </div>

              <div className="space-y-6 mb-8">
                {/* Variants */}
                {serializedProduct.variants &&
                  serializedProduct.variants.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                        Opciones disponibles
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {serializedProduct.variants.map((variant) => (
                          <Button
                            key={variant.id}
                            variant="outline"
                            size="sm"
                            className="rounded-full"
                          >
                            {variant.name}
                            {variant.price &&
                              ` (+$${variant.price.toLocaleString("es-ES")})`}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Stock Status */}
                <div className="flex items-center gap-2">
                  {serializedProduct.stock > 0 ? (
                    <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm font-medium border border-green-100">
                      <CheckCircle2 className="w-4 h-4" />
                      En stock ({serializedProduct.stock} unidades)
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm font-medium border border-red-100">
                      <XCircle className="w-4 h-4" />
                      Agotado
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 mb-10">
                <AddToCartButton
                  productId={serializedProduct.id}
                  disabled={serializedProduct.stock <= 0}
                />
                <Button
                  size="lg"
                  variant="secondary"
                  className="h-12 w-12 sm:h-14 sm:w-auto sm:px-8 rounded-xl font-bold shrink-0"
                  title="Añadir a deseos"
                >
                  <Heart className="w-5 h-5 sm:mr-2" />
                  <span className="hidden sm:inline">Añadir a deseos</span>
                </Button>
              </div>

              <Separator className="mb-8" />

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Package className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Envío</p>
                    <p className="text-xs text-muted-foreground">
                      Calculado al finalizar compra
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Tag className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Categoría</p>
                    <p className="text-xs text-muted-foreground">
                      {product.category?.name || "General"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Actualizado</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(product.updatedAt).toLocaleDateString("es-ES")}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center text-[10px] font-bold border-2 border-muted-foreground rounded text-muted-foreground mt-0.5">
                    ID
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Referencia</p>
                    <p className="text-xs text-muted-foreground uppercase">
                      {product.id.split("-")[0]}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews Section */}
          {product.reviews.length > 0 && (
            <div className="mt-24">
              <div className="flex items-center justify-between mb-12">
                <h2 className="text-3xl font-bold tracking-tight">
                  Opiniones de clientes
                </h2>
                <div
                  className="flex items-center gap-2"
                  role="img"
                  aria-label={`Valoración media: ${averageRating.toFixed(1)} de 5 estrellas`}
                >
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={`star-summary-${star}`}
                        className={`w-5 h-5 ${star <= Math.round(averageRating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/20"}`}
                      />
                    ))}
                  </div>
                  <span className="text-xl font-bold">
                    {averageRating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {product.reviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-6 rounded-2xl border border-border bg-card"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                          {review.user?.name?.[0] ||
                            review.user?.email?.[0]?.toUpperCase() ||
                            "U"}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">
                            {review.user?.name || "Usuario verificado"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString(
                              "es-ES",
                            )}
                          </p>
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-0.5"
                        aria-hidden="true"
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={`star-review-${review.id}-${star}`}
                            className={`w-3 h-3 ${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/20"}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-muted-foreground leading-relaxed italic">
                      &quot;{review.comment || "Sin comentarios."}&quot;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export async function generateStaticParams() {
  const products = await productService.getProducts();
  return products.map((product) => ({
    slug: product.slug,
  }));
}
