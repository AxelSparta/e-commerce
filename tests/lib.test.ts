import { describe, expect, it } from "vitest";
import { getDiscountPercent } from "@/lib/discount";
import { getUnitPrice } from "@/lib/item-price";
import { isCompatible, type PcPart } from "@/lib/pc-builder";
import { productSchema } from "@/lib/validations/product";
import { renderOrderEmail } from "@/services/email.service";
import { getOwnPublicId } from "@/services/image.service";

const part = (socket: string | null, memoryType: string | null): PcPart => ({
  id: "1",
  name: "Pieza",
  price: 1,
  imageUrl: null,
  socket,
  memoryType,
});

describe("compatibilidad de Armá tu PC", () => {
  it("exige el mismo socket y tipo de memoria", () => {
    const selection = { procesadores: part("AM5", "DDR5") };
    expect(isCompatible("mothers", part("AM5", "DDR5"), selection)).toBe(true);
    expect(isCompatible("mothers", part("AM4", "DDR4"), selection)).toBe(false);
    expect(isCompatible("memorias-ram", part(null, "DDR4"), selection)).toBe(
      false,
    );
  });

  it("no descarta piezas sin datos ni otros componentes", () => {
    const selection = { mothers: part("AM5", "DDR5") };
    expect(isCompatible("procesadores", part(null, null), selection)).toBe(
      true,
    );
    expect(isCompatible("gabinetes", part(null, null), selection)).toBe(true);
  });
});

describe("precios", () => {
  it("calcula el descuento sin anunciar de más", () => {
    expect(getDiscountPercent(280000, 350000)).toBe(20);
    expect(getDiscountPercent(90, 100)).toBe(10);
    expect(getDiscountPercent(2, 3)).toBe(33);
    expect(getDiscountPercent(100, 100)).toBeNull();
    expect(getDiscountPercent(100, null)).toBeNull();
  });

  it("usa el precio de la variante si tiene uno propio", () => {
    const product = { price: "100" };
    expect(getUnitPrice({ product, variant: { price: "150" } })).toBe(150);
    expect(getUnitPrice({ product, variant: { price: null } })).toBe(100);
    expect(getUnitPrice({ product, variant: null })).toBe(100);
  });
});

describe("productSchema", () => {
  const base = { name: "A", slug: "a", price: 100, stock: 1 };
  it("trata el precio vacío como ausente", () => {
    expect(
      productSchema.parse({ ...base, compareAtPrice: "" }).compareAtPrice,
    ).toBeUndefined();
  });
  it("rechaza un precio anterior que no es mayor", () => {
    expect(
      productSchema.safeParse({ ...base, compareAtPrice: 100 }).success,
    ).toBe(false);
  });
});

describe("imágenes propias de Cloudinary", () => {
  const root = "https://res.cloudinary.com/demo/image/upload";
  it("sólo reconoce las subidas por la app", () => {
    expect(getOwnPublicId(`${root}/v12/axl-forge/products/a.jpg`, "demo")).toBe(
      "axl-forge/products/a",
    );
    expect(getOwnPublicId(`${root}/v12/otra/a.jpg`, "demo")).toBeNull();
    expect(
      getOwnPublicId(`${root}/v12/axl-forge/products/a.jpg`, "otra"),
    ).toBeNull();
    expect(getOwnPublicId("https://placehold.co/600.png", "demo")).toBeNull();
  });
});

it("el email escapa los nombres", () => {
  const html = renderOrderEmail({
    orderId: "abcdef12-0000",
    to: "a@example.com",
    name: "<b>Ana</b>",
    total: 10,
    items: [{ name: "<script>", quantity: 1, unitPrice: 10 }],
  });
  expect(html).not.toContain("<script>");
  expect(html).not.toContain("<b>Ana");
  expect(html).toContain("#ABCDEF12");
});
