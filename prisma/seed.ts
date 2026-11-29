
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const products = [
    {
      name: "Everyday Sneakers",
      slug: "everyday-sneakers",
      description:
        "Comfortable everyday sneakers with a clean, versatile design.",
      price: 249900,
      image:
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900",
      category: "Footwear",
      stock: 18,
    },
    {
      name: "Classic Backpack",
      slug: "classic-backpack",
      description:
        "A durable backpack with room for your daily essentials.",
      price: 189900,
      image:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",
      category: "Accessories",
      stock: 24,
    },
    {
      name: "Minimal Wristwatch",
      slug: "minimal-wristwatch",
      description:
        "A minimal watch designed for workdays and weekends.",
      price: 329900,
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
      category: "Accessories",
      stock: 12,
    },
    {
      name: "Wireless Headphones",
      slug: "wireless-headphones",
      description:
        "Wireless headphones for music, calls and focused work.",
      price: 499900,
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
      category: "Electronics",
      stock: 10,
    },
    {
      name: "Portable Bluetooth Speaker",
      slug: "portable-bluetooth-speaker",
      description:
        "Enjoy powerful sound wherever you go with this compact wireless Bluetooth speaker. Perfect for travel, home and outdoor use.",
      price: 279900,
      image:
        "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900",
      category: "Electronics",
      stock: 15,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: {
        slug: product.slug,
      },
      update: {},
      create: product,
    });
  }

  console.log("Product seeding completed successfully!");
}

main()
  .catch((error) => {
    console.error("Error while seeding products:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });