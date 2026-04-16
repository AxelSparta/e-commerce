// src/prisma/seed.ts

import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("🌱 Starting seed...");

  // ===============================
  // 1️⃣ CLEAN DATABASE (orden correcto por FK)
  // ===============================

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();

  // ⚠️ NO borramos categorías si usamos upsert
  // así evitamos problemas con relaciones jerárquicas

  // ===============================
  // 2️⃣ CATEGORIES (UPSERT SAFE)
  // ===============================

  const electronics = await prisma.category.upsert({
    where: { slug: "electronics" },
    update: {},
    create: {
      name: "Electronics",
      slug: "electronics",
    },
  });

  const smartphones = await prisma.category.upsert({
    where: { slug: "smartphones" },
    update: {},
    create: {
      name: "Smartphones",
      slug: "smartphones",
      parentId: electronics.id,
    },
  });

  const laptops = await prisma.category.upsert({
    where: { slug: "laptops" },
    update: {},
    create: {
      name: "Laptops",
      slug: "laptops",
      parentId: electronics.id,
    },
  });

  const clothing = await prisma.category.upsert({
    where: { slug: "clothing" },
    update: {},
    create: {
      name: "Clothing",
      slug: "clothing",
    },
  });

  const men = await prisma.category.upsert({
    where: { slug: "men-clothing" },
    update: {},
    create: {
      name: "Men",
      slug: "men-clothing",
      parentId: clothing.id,
    },
  });

  const women = await prisma.category.upsert({
    where: { slug: "women-clothing" },
    update: {},
    create: {
      name: "Women",
      slug: "women-clothing",
      parentId: clothing.id,
    },
  });

  const home = await prisma.category.upsert({
    where: { slug: "home" },
    update: {},
    create: {
      name: "Home",
      slug: "home",
    },
  });

  // ===============================
  // 3️⃣ PRODUCTS (20)
  // ===============================

  const productsData = [
    { name: "iPhone 15 Pro", price: 999, categoryId: smartphones.id },
    { name: "Samsung Galaxy S24", price: 899, categoryId: smartphones.id },
    { name: "Google Pixel 8", price: 799, categoryId: smartphones.id },
    { name: "Xiaomi 14", price: 699, categoryId: smartphones.id },

    { name: "MacBook Pro M3", price: 1999, categoryId: laptops.id },
    { name: "Dell XPS 15", price: 1699, categoryId: laptops.id },
    { name: "HP Spectre x360", price: 1499, categoryId: laptops.id },
    { name: "Lenovo ThinkPad X1", price: 1599, categoryId: laptops.id },

    { name: "Men T-Shirt Basic", price: 29, categoryId: men.id },
    { name: "Men Slim Jeans", price: 79, categoryId: men.id },
    { name: "Men Hoodie", price: 59, categoryId: men.id },
    { name: "Men Jacket Winter", price: 129, categoryId: men.id },

    { name: "Women Summer Dress", price: 69, categoryId: women.id },
    { name: "Women Leather Jacket", price: 149, categoryId: women.id },
    { name: "Women Sneakers", price: 89, categoryId: women.id },
    { name: "Women Handbag", price: 119, categoryId: women.id },

    { name: "Modern Sofa", price: 899, categoryId: home.id },
    { name: "Wood Dining Table", price: 699, categoryId: home.id },
    { name: "Office Chair Ergonomic", price: 199, categoryId: home.id },
    { name: "LED Floor Lamp", price: 89, categoryId: home.id },
  ];

  for (const product of productsData) {
    const slug = product.name.toLowerCase().replace(/\s+/g, "-");

    await prisma.product.create({
      data: {
        name: product.name,
        slug,
        description: `High quality ${product.name}`,
        price: product.price,
        stock: Math.floor(Math.random() * 50) + 10,
        isActive: true,
        categoryId: product.categoryId,
        images: {
          create: [
            {
              imageUrl: "https://via.placeholder.com/600x600",
              altText: `${product.name} main image`,
              isMain: true,
              position: 1,
            },
            {
              imageUrl: "https://via.placeholder.com/600x600",
              altText: `${product.name} secondary image`,
              isMain: false,
              position: 2,
            },
          ],
        },
      },
    });
  }

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
