import { connection } from "next/server";
import { categoryService } from "@/services/category.service";
import { CategoryTable } from "./CategoryTable";

export default async function CategoriasPage() {
  await connection();

  const categories = await categoryService.getCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Categorías</h1>
        <p className="text-sm text-muted-foreground">
          Organización de categorías del catálogo
        </p>
      </div>

      <CategoryTable categories={categories} />
    </div>
  );
}
