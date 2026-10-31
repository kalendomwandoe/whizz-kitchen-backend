import { prisma } from "../constants/index.ts";
import { slugify } from "../utils/slugify.ts";
import {
  ProductFilters,
  CreateProductInput,
  UpdateProductInput,
  UpdateProductVariantInput,
  AddProductVariantInput,
  CreateProductImageInput,
} from "../types/product.ts";
import { AppError } from "../utils/error-handler.ts";

interface ProductRating {
  average: number | null;
  count: number;
}

const variantInclude = { images: { orderBy: { position: "asc" as const } } };

// One grouped query for all products, instead of one query per product.
const attachRatings = async <T extends { id: string }>(
  products: T[],
): Promise<(T & { rating: ProductRating })[]> => {
  if (products.length === 0) return [];

  const grouped = await prisma.review.groupBy({
    by: ["productId"],
    where: { productId: { in: products.map((p) => p.id) }, isApproved: true },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const byProduct = new Map(grouped.map((g) => [g.productId, g]));

  return products.map((product) => {
    const stats = byProduct.get(product.id);
    return {
      ...product,
      rating: { average: stats?._avg.rating ?? null, count: stats?._count._all ?? 0 },
    };
  });
};

export const listProductsPublic = async (filters: ProductFilters, page = 1, limit = 20) => {
  const where: Record<string, unknown> = {
    isActive: true,
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.search && { name: { contains: filters.search, mode: "insensitive" } }),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        variants: { where: { isActive: true }, include: variantInclude },
        category: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

    return {
    products: await attachRatings(products),
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const getProductPublic = async (idOrSlug: string) => {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }], isActive: true },
    include: {
      variants: { where: { isActive: true }, include: variantInclude },
      category: true,
    },
  });
  if (!product) throw new AppError("Product not found", 404);
  const [withRating] = await attachRatings([product]);
  return withRating ?? { ...product, rating: { average: null, count: 0 } };
};

export const listProductsAdmin = async (filters: ProductFilters, page = 1, limit = 20) => {
  const where: Record<string, unknown> = {
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.search && { name: { contains: filters.search, mode: "insensitive" } }),
        ...(filters.isActive !== undefined && { isActive: filters.isActive }),  
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: { variants: { include: variantInclude }, category: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return { products, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

export const getProductAdmin = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: { include: variantInclude }, category: true },
  });
  if (!product) throw new AppError("Product not found", 404);
  return product;
};

export const createProduct = async (data: CreateProductInput) => {
  if (!data.variants || data.variants.length === 0) {
    throw new AppError("A product needs at least one variant", 400);
  }

  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new AppError("A product with this slug already exists", 409);

  const seen = new Set<string>();
  for (const v of data.variants) {
    const key = `${v.size}::${v.color ?? ""}`;
    if (seen.has(key)) throw new AppError(`Duplicate variant: ${v.size} ${v.color ?? ""}`, 400);
    seen.add(key);
  }

  return prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      categoryId: data.categoryId,
      variants: {
        create: data.variants.map((v) => ({
          size: v.size,
          color: v.color,
          price: v.price,
          stock: v.stock ?? 0,
          isComingSoon: v.isComingSoon ?? false,
          images: v.images
            ? { create: v.images.map((img, i) => ({ ...img, position: img.position ?? i })) }
            : undefined,
        })),
      },
    },
    include: { variants: { include: variantInclude } },
  });
};

export const updateProduct = async (productId: string, data: UpdateProductInput) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError("Product not found", 404);

  let slug: string | undefined;
  if (data.slug) {
    slug = slugify(data.slug);
    const dup = await prisma.product.findUnique({ where: { slug } });
    if (dup && dup.id !== productId) throw new AppError("A product with this slug already exists", 409);
  }

  return prisma.product.update({
    where: { id: productId },
    data: { name: data.name, slug, description: data.description, categoryId: data.categoryId },
  });
};

export const setProductActive = async (productId: string, isActive: boolean) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError("Product not found", 404);
  return prisma.product.update({ where: { id: productId }, data: { isActive } });
};

export const addVariant = async (productId: string, data: AddProductVariantInput) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError("Product not found", 404);

  const existing = await prisma.productVariant.findFirst({
    where: { productId, size: data.size, color: data.color ?? null },
  });
  if (existing) throw new AppError("This size/color already exists for this product", 409);

  return prisma.productVariant.create({
    data: {
      productId,
      size: data.size,
      color: data.color,
      price: data.price,
      stock: data.stock ?? 0,
      isComingSoon: data.isComingSoon ?? false,
      images: data.images
        ? { create: data.images.map((img, i) => ({ ...img, position: img.position ?? i })) }
        : undefined,
    },
    include: variantInclude,
  });
};

export const updateVariant = async (
  productId: string,
  variantId: string,
  data: UpdateProductVariantInput,
) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant || variant.productId !== productId) throw new AppError("Variant not found", 404);

  return prisma.productVariant.update({
    where: { id: variantId },
    data: { size: data.size, color: data.color, price: data.price, isComingSoon: data.isComingSoon },
  });
};

export const setVariantActive = async (productId: string, variantId: string, isActive: boolean) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant || variant.productId !== productId) throw new AppError("Variant not found", 404);
  return prisma.productVariant.update({ where: { id: variantId }, data: { isActive } });
};

export const addImage = async (
  productId: string,
  variantId: string,
  data: CreateProductImageInput,
) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  // The variant must exist AND belong to the product named in the address.
  if (!variant || variant.productId !== productId) throw new AppError("Variant not found", 404);

  const count = await prisma.productImage.count({ where: { variantId } });
  return prisma.productImage.create({
    data: { variantId, url: data.url, position: data.position ?? count, altText: data.altText },
  });
};

export const removeImage = async (productId: string, variantId: string, imageId: string) => {
  const image = await prisma.productImage.findUnique({
    where: { id: imageId },
    include: { variant: { select: { productId: true } } },
  });
  // The image must belong to the variant, and that variant to the product, in the address.
  if (!image || image.variantId !== variantId || image.variant.productId !== productId) {
    throw new AppError("Image not found", 404);
  }
  await prisma.productImage.delete({ where: { id: imageId } });
};


// ─── Delete (owner only): permanent, and only for products never ordered ───

// What deleting this product would remove. Changes nothing.
export const getDeletionImpact = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { name: true },
  });
  if (!product) throw new AppError("Product not found", 404);

  const ofThisProduct = { variant: { productId } };

  const [variants, orders, reviews, stockMovements, cartItems] = await Promise.all([
    prisma.productVariant.count({ where: { productId } }),
    prisma.order.count({ where: { items: { some: ofThisProduct } } }),
    prisma.review.count({ where: { productId } }),
    prisma.stockMovement.count({ where: ofThisProduct }),
    prisma.cartItem.count({ where: ofThisProduct }),
  ]);

  return {
    name: product.name,
    variants,
    orders,
    reviews,
    stockMovements,
    cartItems,
    // Orders keep a link to the exact size that was bought, so a product that
    // has ever been ordered must stay (hide it instead).
    canDelete: orders === 0,
  };
};

export const deleteProduct = async (productId: string) => {
  await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (!product) throw new AppError("Product not found", 404);

    const orders = await tx.order.count({
      where: { items: { some: { variant: { productId } } } },
    });
    if (orders > 0) {
      throw new AppError(
        `This product is part of ${orders} ${orders === 1 ? "order" : "orders"} and can't be deleted. Hide it instead.`,
        409,
      );
    }

    // Anything sitting in a shopping cart would block the delete. Carts are
    // temporary, so those lines are simply removed.
    await tx.cartItem.deleteMany({ where: { variant: { productId } } });

    // Its sizes, photos, stock history and reviews are removed with it.
    await tx.product.delete({ where: { id: productId } });
  });
};