import Image from "next/image";
import Link from "next/link";
import type { ProductWithImages } from "@/types/Product.type";

export function ProductCard({ product }: { product: ProductWithImages }) {
  return (
    <div className="border flex flex-col gap-2 p-4 rounded-lg">
      <Image
        src={product.images[0]?.imageUrl}
        unoptimized
        alt={product.name}
        width={500}
        height={500}
        className="w-full h-48 object-cover"
      />
      <h2 className="text-lg font-bold mt-2">{product.name}</h2>

      <p>${product.price.toFixed(2)}</p>
      <button type="button" className="bg-blue-500 text-white px-4 py-2 rounded-lg">Agregar al carrito</button>

      <Link href={`/products/${product.slug}`}>Ver detalle</Link>
    </div>
  );
}
