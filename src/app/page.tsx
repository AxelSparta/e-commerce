import Image from "next/image";
import Link from "next/link";
import { BentoGrid, BentoItem } from "@/components/BentoGrid";
import { ProductGrid } from "@/components/Products";
import { Button } from "@/components/ui/button";
import { productService } from "@/services/product.service";

export default async function Home() {
  const featuredProducts = await productService.getFeaturedProducts();

  return (
    <div className="flex flex-col gap-16 pb-20">
      <section className="container mx-auto px-4 pt-16">
        <h1 className="max-w-3xl text-4xl md:text-5xl font-bold tracking-tight text-balance">
          Componentes y PC gamer, con un armador que filtra lo compatible
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground leading-relaxed">
          AXL Forge es una tienda online de demostración, con carrito, pagos de
          prueba con Mercado Pago y panel de administración. Está hecha con
          Next.js, Prisma y PostgreSQL.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-xl bg-principal text-white hover:bg-principal/90"
          >
            <Link href="/arma-tu-pc">Armá tu PC</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-xl">
            <Link href="/products">Ver la tienda</Link>
          </Button>
        </div>
      </section>

      <section className="container mx-auto px-4">
        <h2 className="text-3xl font-bold tracking-tight mb-8">Categorías</h2>
        <BentoGrid>
          <BentoItem
            title="Procesadores"
            href="/products?category=Procesadores"
            span="row-span-2 md:col-span-2 md:row-span-2"
            className="bg-blue-500/10 hover:bg-blue-500/20"
          >
            <Image
              src="/assets/cpu.jpg"
              alt="Procesadores (CPUs)"
              fill
              priority
              className="object-cover absolute inset-0 top-0 left-0 -z-10 dark:brightness-50"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Placas de Video"
            href="/products?category=Placas%20de%20Video"
            span="md:col-span-2"
            className="bg-purple-500/10 hover:bg-purple-500/20"
          >
            <Image
              src="/assets/gpu.jpg"
              alt="Tarjetas Gráficas (GPUs)"
              fill
              priority
              className="object-cover absolute inset-0 top-0 left-0 -z-10 dark:brightness-50"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-purple-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Memorias RAM"
            href="/products?category=Memorias%20RAM"
            span="md:col-span-1"
            className="bg-emerald-500/10 hover:bg-emerald-500/20"
          >
            <Image
              src="/assets/ram.jpg"
              alt="Memorias RAM"
              fill
              className="object-cover absolute inset-0 top-0 left-0 -z-10 dark:brightness-50"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Almacenamiento"
            href="/products?category=Almacenamiento"
            span="col-span-2 md:col-span-1"
            className="bg-amber-500/10 hover:bg-amber-500/20"
          >
            <Image
              src="/assets/storage.jpg"
              alt="Discos de Almacenamiento SSD/HDD"
              fill
              className="object-cover absolute inset-0 top-0 left-0 -z-10 dark:brightness-50"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Mothers"
            href="/products?category=Mothers"
            span="sm:col-span-2 md:col-span-2"
            className="bg-rose-500/10 hover:bg-rose-500/20"
          >
            <Image
              src="/assets/motherboard.jpg"
              alt="Placas Base (Motherboards)"
              fill
              className="object-cover absolute inset-0 top-0 left-0 -z-10 dark:brightness-50"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-rose-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Gabinetes"
            href="/products?category=Gabinetes"
            span="md:col-span-2"
            className="bg-cyan-500/10 hover:bg-cyan-500/20"
          >
            <Image
              src="/assets/case.jpg"
              alt="Gabinete"
              fill
              className="object-cover absolute inset-0 top-0 left-0 -z-10 dark:brightness-50"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-cyan-500/20 via-transparent to-transparent" />
          </BentoItem>
        </BentoGrid>
      </section>

      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold tracking-tight">
            Productos destacados
          </h2>
          <Link
            href="/products"
            className="text-sm font-medium text-principal hover:underline"
          >
            Ver todos
          </Link>
        </div>
        <ProductGrid products={featuredProducts} />
      </section>
    </div>
  );
}
