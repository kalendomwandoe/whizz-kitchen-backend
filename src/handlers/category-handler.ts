import { prisma } from "../constants/index.ts";
import { slugify } from "../utils/slugify.ts";
import {
  CategoryFilters,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../types/category.ts";
import { AppError } from "../utils/error-handler.ts";

// List — public, no admin gate. Product count included since the
// storefront's category nav typically wants to show how many items
// are in each category.
export const listCategories = async (filters: CategoryFilters) => {
  const where: Record<string, unknown> = {
    ...(filters.search && {
      name: { contains: filters.search, mode: "insensitive" },
    }),
  };

  return prisma.category.findMany({
    where,
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
};

// Get Single — accepts either an id or a slug, since the storefront
// will look categories up by slug (for clean URLs) while the admin
// dashboard more naturally works with ids.
export const getCategory = async (idOrSlug: string) => {
  const category = await prisma.category.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: { _count: { select: { products: true } } },
  });
  if (!category) throw new AppError("Category not found", 404);
  return category;
};

// Create

export const createCategory = async (data: CreateCategoryInput) => {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    throw new AppError("A category with this slug already exists", 409);
  }

  return prisma.category.create({
    data: { name: data.name, slug,imageUrl: data.imageUrl },
  });
};

// Update

export const updateCategory = async (
  categoryId: string,
  data: UpdateCategoryInput,
) => {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new AppError("Category not found", 404);

  // Only re-slugify if a new slug was explicitly given — updating just
  // the name shouldn't silently change the URL a category is already
  // published at.
  let slug: string | undefined;
  if (data.slug) {
    slug = slugify(data.slug);
    const dup = await prisma.category.findUnique({ where: { slug } });
    if (dup && dup.id !== categoryId) {
      throw new AppError("A category with this slug already exists", 409);
    }
  }

  return prisma.category.update({
    where: { id: categoryId },
    data: {
      name: data.name,
      slug,
      imageUrl: data.imageUrl,
    },
  });
};

// Delete — blocked if products still reference this category, rather
// than letting a raw foreign-key constraint error surface to the client.

export const deleteCategory = async (categoryId: string) => {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { products: true } } },
  });
  if (!category) throw new AppError("Category not found", 404);

  if (category._count.products > 0) {
    throw new AppError(
      "Cannot delete a category that still has products assigned to it",
      400,
    );
  }

  await prisma.category.delete({ where: { id: categoryId } });
};