import "dotenv/config";
import { prisma } from "../src/constants/index.ts";

async function getOrCreateCategory(name: string, slug: string) {
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) return existing;
  return prisma.category.create({ data: { name, slug } });
}

async function main() {
  const sauces = await getOrCreateCategory("Sauces", "sauces");
  const merchandise = await getOrCreateCategory("Merchandise", "merchandise");
  const snacks = await getOrCreateCategory("Snacks", "snacks");

  await prisma.product.upsert({
    where: { slug: "whizz-beefire-sauce-v2" },
    update: {},
    create: {
      name: "Whizz Beefire Sauce",
      slug: "whizz-beefire-sauce-v2",
      categoryId: sauces.id,
      variants: {
        create: [
          { size: "200ml", price: 650, stock: 20, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204660/whizz_beefire_sauce_200_ml.png", position: 0 }] } },
          { size: "500ml", price: 0, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204662/whizz_beefire_sauce_500_ml.png", position: 0 }] } },
          { size: "750ml", price: 0, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204661/whizz_beefire_sauce_750ml.png", position: 0 }] } },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "whizz-lemongrass-sauce" },
    update: {},
    create: {
      name: "Whizz Lemongrass Sauce",
      slug: "whizz-lemongrass-sauce",
      categoryId: sauces.id,
      variants: {
        create: [
          { size: "200ml", price: 650, stock: 20, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204663/whizz_lemongrass_sauce_200ml.png", position: 0 }] } },
          { size: "500ml", price: 0, stock: 0, isComingSoon: true },
          { size: "750ml", price: 0, stock: 0, isComingSoon: true },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "smoky-mango-whizz-sauce" },
    update: {},
    create: {
      name: "Smoky Mango Whizz Sauce",
      slug: "smoky-mango-whizz-sauce",
      categoryId: sauces.id,
      variants: {
        create: [
          { size: "200ml", price: 650, stock: 20, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204652/smoky_mango_whizz_sauce_200ml.png", position: 0 }] } },
          { size: "500ml", price: 0, stock: 0, isComingSoon: true },
          { size: "750ml", price: 0, stock: 0, isComingSoon: true },
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "whizz-kitchen-cap" },
    update: {},
    create: {
      name: "Whizz Kitchen Cap",
      slug: "whizz-kitchen-cap",
      categoryId: merchandise.id,
      variants: {
        create: ["S", "M", "L"].map((size) => ({
          size,
          price: 450,
          stock: 10,
          images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204662/whizz_kitchen_cap_black.png", position: 0 }] },
        })),
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "whizz-kitchen-apron" },
    update: {},
    create: {
      name: "Whizz Kitchen Apron",
      slug: "whizz-kitchen-apron",
      categoryId: merchandise.id,
      variants: {
        create: ["S", "M", "L"].map((size) => ({
          size,
          price: 600,
          stock: 10,
          images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204657/whizz_kitchen_apron.png", position: 0 }] },
        })),
      },
    },
  });

  // Round neck — ONE product now, color + size as the variant, color toggle on the card
  await prisma.product.upsert({
    where: { slug: "whizz-round-neck-tshirt" },
    update: {},
    create: {
      name: "Whizz Round Neck T-Shirt",
      slug: "whizz-round-neck-tshirt",
      categoryId: merchandise.id,
      variants: {
        create: [
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "White",
            price: 1100,
            stock: 10,
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204603/whizz_round_neck_t-shirt_white.jpg", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Black",
            price: 1100,
            stock: 10,
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204603/whizz_round_neck_t-shirt_black.jpg", position: 0 }] },
          })),
        ],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "whizz-collar-neck-tshirt" },
    update: {},
    create: {
      name: "Whizz Collar Neck T-Shirt",
      slug: "whizz-collar-neck-tshirt",
      categoryId: merchandise.id,
      variants: {
        create: ["S", "M", "L"].map((size) => ({
          size,
          price: 1600,
          stock: 10,
          images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791204663/whizz_collar_neck_t-shirt.png", position: 0 }] },
        })),
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "whizz-kitchen-hoodie" },
    update: {},
    create: {
      name: "Whizz Kitchen Hoodie",
      slug: "whizz-kitchen-hoodie",
      categoryId: merchandise.id,
      variants: { create: ["S", "M", "L"].map((size) => ({ size, price: 2000, stock: 0, isComingSoon: true })) },
    },
  });

  await prisma.product.upsert({
    where: { slug: "whizz-milkshake" },
    update: {},
    create: {
      name: "Whizz Milkshake",
      slug: "whizz-milkshake",
      categoryId: snacks.id,
      variants: {
        create: [{ size: "TBD", price: 0, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791206966/whizz_milkshake.jpg", position: 0 }] } }],
      },
    },
  });

  await prisma.product.upsert({
    where: { slug: "whizz-crisps" },
    update: {},
    create: {
      name: "Whizz Crisps",
      slug: "whizz-crisps",
      categoryId: snacks.id,
      variants: {
        create: [{ size: "TBD", price: 0, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791206966/whizz_crisps.jpg", position: 0 }] } }],
      },
    },
  });

  console.log("Catalog seeded.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());