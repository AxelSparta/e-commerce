import { productService } from "@/services/product.service";
import type { ProductWithImages } from "@/types/Product.type";
import { ProductCard } from "./ProductCard";

export async function Products () {
	const products: ProductWithImages[] = await productService.getProductsWithImages();
		return (
			<div className="grid grid-cols-[repeat(auto-fill,minmax(250px,300px))] gap-4 container mx-auto px-4 py-10 place-content-center">
				{products.map((product) => (
					<ProductCard key={product.id} product={product} />
				))}
			</div>
		);
}