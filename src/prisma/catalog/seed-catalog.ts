/**
 * Carga el catálogo de demostración: categorías, productos e imágenes propias
 * generadas acá (ícono + nombre) y subidas a Cloudinary.
 *
 * Se puede repetir: crea sólo lo que falta y no pisa productos editados.
 * Uso: pnpm seed:catalog
 */
import { createHash } from "node:crypto";
import * as icons from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { prisma } from "../../lib/prisma";
import { CATALOG, type CatalogCategory } from "./data";

const CONCURRENCY = 6;
const SIZE = 800;

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable ${name}`);
  return value;
}

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\+/g, " plus ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function wrap(text: string, max: number) {
  const lines: string[] = [""];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${word}`.length > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
}

async function renderImage(category: CatalogCategory, name: string) {
  // biome-ignore lint/performance/noDynamicNamespaceImportAccess: es un script, no va al bundle.
  const Icon = icons[category.icon as keyof typeof icons] as
    | icons.LucideIcon
    | undefined;
  if (!Icon) throw new Error(`No existe el ícono ${category.icon}`);

  const hue = Math.round(
    (CATALOG.indexOf(category) * 360) / Math.max(CATALOG.length, 1),
  );
  const icon = renderToStaticMarkup(
    createElement(Icon, { size: 300, color: "white", strokeWidth: 1.2 }),
  ).replace("<svg", '<svg x="250" y="150"');
  const text = wrap(name, 28)
    .map(
      (line, i) =>
        `<text x="400" y="${570 + i * 50}" text-anchor="middle" font-family="sans-serif" font-size="38" font-weight="700" fill="white">${escapeXml(line)}</text>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,34%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360},60%,14%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>${icon}${text}</svg>`;
  return sharp(Buffer.from(svg)).webp({ quality: 82 }).toBuffer();
}

async function upload(image: Buffer, slug: string): Promise<string> {
  const params: Record<string, string> = {
    public_id: `axl-forge/products/catalogo/${slug}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  const body = new FormData();
  for (const [key, value] of Object.entries(params)) body.append(key, value);
  body.append("api_key", env("CLOUDINARY_API_KEY"));
  body.append(
    "signature",
    createHash("sha1")
      .update(toSign + env("CLOUDINARY_API_SECRET"))
      .digest("hex"),
  );
  body.append("file", new Blob([new Uint8Array(image)]), `${slug}.webp`);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env("CLOUDINARY_CLOUD_NAME")}/image/upload`,
    { method: "POST", body, signal: AbortSignal.timeout(30000) },
  );
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error?.message ?? `Error ${response.status}`);
  }
  return result.secure_url;
}

async function main() {
  const jobs: (() => Promise<void>)[] = [];
  let created = 0;

  for (const category of CATALOG) {
    const { id: categoryId } = await prisma.category.upsert({
      where: { slug: category.slug },
      create: { name: category.name, slug: category.slug },
      update: {},
    });
    category.products.forEach((product, index) => {
      jobs.push(async () => {
        const slug = slugify(product.name);
        if (await prisma.product.count({ where: { slug } })) return;
        const imageUrl = await upload(
          await renderImage(category, product.name),
          slug,
        );
        await prisma.product.create({
          data: {
            name: product.name,
            slug,
            description: product.specs,
            price: product.price,
            stock: 5 + index * 3,
            socket: product.socket,
            memoryType: product.memoryType,
            categoryId,
            images: {
              create: { imageUrl, altText: product.name, isMain: true },
            },
          },
        });
        created++;
      });
    });
  }

  const errors: unknown[] = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        await job().catch((error) => errors.push(error));
      }
    }),
  );

  console.info(`Productos creados: ${created}. Errores: ${errors.length}`);
  for (const error of errors.slice(0, 5)) console.error(error);
  if (errors.length > 0) process.exitCode = 1;
}

main().finally(() => prisma.$disconnect());
