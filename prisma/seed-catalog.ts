import "dotenv/config";
import { prisma } from "../src/constants/index.ts";

const MANAGED_SLUGS = [
  "whizz-beefire-sauce-v2",
  "whizz-lemongrass-sauce",
  "smoky-mango-whizz-sauce",
  "whizz-kitchen-cap",
  "whizz-kitchen-apron",
  "whizz-round-neck-tshirt",
  "whizz-collar-neck-tshirt",
  "whizz-kitchen-hoodie",
  "whizz-milkshake",
  "whizz-crisps",
];

async function getOrCreateCategory(name: string, slug: string) {
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) return existing;
  return prisma.category.create({ data: { name, slug } });
}

async function main() {
  // Wipe only the products this script manages, so variants/images are
  // always recreated fresh — cascades automatically remove their
  // variants and images too.
  await prisma.product.deleteMany({ where: { slug: { in: MANAGED_SLUGS } } });

  const sauces = await getOrCreateCategory("Sauces", "sauces");
  const merchandise = await getOrCreateCategory("Merchandise", "merchandise");
  const snacks = await getOrCreateCategory("Snacks", "snacks");

  await prisma.product.create({
    data: {
      name: "Whizz Beefire Sauce",
      slug: "whizz-beefire-sauce-v2",
      categoryId: sauces.id,
      variants: {
        create: [
          { size: "200ml", price: 650, stock: 20, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791280869/Whizz_Beefire_Sauce_200ml.png", position: 0 }] } },
          { size: "500ml", price: 1000, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791280874/Whizz_beefire_Suace_500ml.png", position: 0 }] } },
          { size: "750ml", price: 15000, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791280869/whizz_beefire_sauce_750ml.png", position: 0 }] } },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Whizz Lemongrass Sauce",
      slug: "whizz-lemongrass-sauce",
      categoryId: sauces.id,
      variants: {
        create: [
          { size: "200ml", price: 650, stock: 20, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791274188/Lemon_Grass_Sauce_200ml.png", position: 0 }] } },
          { size: "500ml", price: 1000, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791274186/Lemon_Grass_Sauce_500ml.png", position: 0 }] } },
          { size: "750ml", price: 1500, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791274185/Lemon_Grass_Sauce_750ml.png", position: 0 }] } },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Smoky Mango Whizz Sauce",
      slug: "smoky-mango-whizz-sauce",
      categoryId: sauces.id,
      variants: {
        create: [
          { size: "200ml", price: 650, stock: 20, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791279921/Smoky_Mango_Sauce_200ml.png", position: 0 }] } },
          { size: "500ml", price: 1000, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791279810/Smoky_Mango_Whizz_Sauce_500ml.png", position: 0 }] } },
          { size: "750ml", price: 1500, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791279808/Smoky_Mango_Whizz_Sauce_750ml.png", position: 0 }] } },
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Whizz Kitchen Cap",
      slug: "whizz-kitchen-cap",
      categoryId: merchandise.id,
      variants: {
        create: [
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "White",
            price: 450,
            stock: 0,
            
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791283792/Whizz_Cap_White.jpg", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Black",
            price: 450,
            stock: 0,
           
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791283790/Whizz_Cap_Black.jpg", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Grey",
            price: 450,
            stock: 0,
           
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791283792/Whizz_Cap_Grey.jpg", position: 0 }] },
          }))
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Whizz Kitchen Apron",
      slug: "whizz-kitchen-apron",
      categoryId: merchandise.id,
      variants: {
        create: [
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "White",
            price: 600,
            stock: 0,
            
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791284319/Whizz_Apron_White.jpg", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Black",
            price: 600,
            stock: 0,
           
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791284316/Whizz_Apron_Black.jpg", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Grey",
            price: 600,
            stock: 0,
           
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791284320/Whizz_Apron_Grey.jpg", position: 0 }] },
          }))
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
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

  await prisma.product.create({
    data: {
      name: "Whizz Collar Neck T-Shirt",
      slug: "whizz-collar-neck-tshirt",
      categoryId: merchandise.id,
      variants: {
        create: [
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "White",
            price: 1100,
            stock: 0,
            
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791281989/Whizz_Polo_White.png", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Black",
            price: 1100,
            stock: 0,
           
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791281989/Whizz_Polo_Black.png", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Grey",
            price: 1100,
            stock: 0,
           
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791281989/Whizz_Polo_Grey.png", position: 0 }] },
          }))
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Whizz Kitchen Hoodie",
      slug: "whizz-kitchen-hoodie",
      categoryId: merchandise.id,
        variants: {
        create: [
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "White",
            price: 2100,
            stock: 0,
            isComingSoon: true,
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791272747/Whizz_Hoodie_White.png", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Black",
            price: 2100,
            stock: 0,
            isComingSoon: true,
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791272745/Whizz_Hoodie_Black.png", position: 0 }] },
          })),
          ...["S", "M", "L"].map((size) => ({
            size,
            color: "Grey",
            price: 2100,
            stock: 0,
            isComingSoon: true,
            images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791272743/Whizz_Hoddie_Grey.png", position: 0 }] },
          }))
        ],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Whizz Milkshake",
      slug: "whizz-milkshake",
      categoryId: snacks.id,
      variants: {
        create: [{ size: "TBD", price: 0, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791206966/whizz_milkshake.jpg", position: 0 }] } }],
      },
    },
  });

  await prisma.product.create({
    data: {
      name: "Whizz Crisps",
      slug: "whizz-crisps",
      categoryId: snacks.id,
      variants: {
        create: [{ size: "TBD", price: 0, stock: 0, isComingSoon: true, images: { create: [{ url: "https://res.cloudinary.com/efkyxljf/image/upload/v1791206966/whizz_crisps.jpg", position: 0 }] } }],
      },
    },
  });

  console.log("Catalog reseeded fresh.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());