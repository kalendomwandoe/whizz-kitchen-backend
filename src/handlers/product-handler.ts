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

// ─── Public: storefront browsing ───────────────────────────────────────────
// Only active products, only active variants — a customer should never see
// a discontinued product or a size that's been pulled from sale.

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
        variants: { where: { isActive: true } },
        images: { orderBy: { position: "asc" } },
        category: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    products,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const getProductPublic = async (idOrSlug: string) => {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }], isActive: true },
    include: {
      variants: { where: { isActive: true } },
      images: { orderBy: { position: "asc" } },
      category: true,
    },
  });
  if (!product) throw new AppError("Product not found", 404);
  return product;
};

// ─── Admin: sees everything, including inactive products/variants ─────────

export const listProductsAdmin = async (filters: ProductFilters, page = 1, limit = 20) => {
  const where: Record<string, unknown> = {
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.search && { name: { contains: filters.search, mode: "insensitive" } }),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: { variants: true, images: { orderBy: { position: "asc" } }, category: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    products,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const getProductAdmin = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true, images: { orderBy: { position: "asc" } }, category: true },
  });
  if (!product) throw new AppError("Product not found", 404);
  return product;
};

// ─── Create — product + at least one variant, optional images, one write ──

export const createProduct = async (data: CreateProductInput) => {
  if (!data.variants || data.variants.length === 0) {
    throw new AppError("A product needs at least one variant", 400);
  }

  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new AppError("A product with this slug already exists", 409);

  // Duplicate sizes within the same request would violate the
  // @@unique([productId, size]) constraint at the database level —
  // catching it here gives a clearer message than a raw Prisma error.
  const sizes = data.variants.map((v) => v.size);
  if (new Set(sizes).size !== sizes.length) {
    throw new AppError("Duplicate size in variant list", 400);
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
          price: v.price,
          stock: v.stock ?? 0,
        })),
      },
      images: data.images
        ? { create: data.images.map((img, i) => ({ ...img, position: img.position ?? i })) }
        : undefined,
    },
    include: { variants: true, images: true },
  });
};

// ─── Update — top-level product fields only, never variants/images inline ─

export const updateProduct = async (productId: string, data: UpdateProductInput) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError("Product not found", 404);

  let slug: string | undefined;
  if (data.slug) {
    slug = slugify(data.slug);
    const dup = await prisma.product.findUnique({ where: { slug } });
    if (dup && dup.id !== productId) {
      throw new AppError("A product with this slug already exists", 409);
    }
  }

  return prisma.product.update({
    where: { id: productId },
    data: {
      name: data.name,
      slug,
      description: data.description,
      categoryId: data.categoryId,
    },
  });
};

// ─── Toggle active — this IS the "delete" for a product ────────────────────

export const setProductActive = async (productId: string, isActive: boolean) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError("Product not found", 404);

  return prisma.product.update({ where: { id: productId }, data: { isActive } });
};

// ─── Variants ───────────────────────────────────────────────────────────────

export const addVariant = async (productId: string, data: AddProductVariantInput) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError("Product not found", 404);

  const existing = await prisma.productVariant.findUnique({
    where: { productId_size: { productId, size: data.size } },
  });
  if (existing) throw new AppError("This size already exists for this product", 409);

  return prisma.productVariant.create({
    data: {
      productId,
      size: data.size,
      price: data.price,
      stock: data.stock ?? 0,
    },
  });
};

// Price/size only — stock is deliberately excluded, see note above.
export const updateVariant = async (
  productId: string,
  variantId: string,
  data: UpdateProductVariantInput,
) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant || variant.productId !== productId) {
    throw new AppError("Variant not found", 404);
  }

  return prisma.productVariant.update({
    where: { id: variantId },
    data: { size: data.size, price: data.price },
  });
};

export const setVariantActive = async (
  productId: string,
  variantId: string,
  isActive: boolean,
) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant || variant.productId !== productId) {
    throw new AppError("Variant not found", 404);
  }

  return prisma.productVariant.update({ where: { id: variantId }, data: { isActive } });
};

// ─── Images — no order/cart history references these, so a real delete ────
// ─── is safe here, unlike products/variants.                              ─

export const addImage = async (productId: string, data: CreateProductImageInput) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new AppError("Product not found", 404);

  const count = await prisma.productImage.count({ where: { productId } });

  return prisma.productImage.create({
    data: {
      productId,
      url: data.url,
      position: data.position ?? count,
      altText: data.altText,
    },
  });
};

export const removeImage = async (productId: string, imageId: string) => {
  const image = await prisma.productImage.findUnique({ where: { id: imageId } });
  if (!image || image.productId !== productId) {
    throw new AppError("Image not found", 404);
  }

  await prisma.productImage.delete({ where: { id: imageId } });
};