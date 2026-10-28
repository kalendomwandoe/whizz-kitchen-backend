import { prisma } from "../constants/index.ts";
import { slugify } from "../utils/slugify.ts";
import { RecipeFilters, CreateRecipeInput, UpdateRecipeInput } from "../types/recipe.ts";
import { AppError } from "../utils/error-handler.ts";

// ─── Public: only published recipes ────────────────────────────────────────

export const listRecipesPublic = async (filters: RecipeFilters, page = 1, limit = 20) => {
  const where: Record<string, unknown> = {
    isPublished: true,
    ...(filters.search && { title: { contains: filters.search, mode: "insensitive" } }),
  };

  const [total, recipes] = await Promise.all([
    prisma.recipe.count({ where }),
    prisma.recipe.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    recipes,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const getRecipePublic = async (idOrSlug: string) => {
  const recipe = await prisma.recipe.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }], isPublished: true },
  });
  if (!recipe) throw new AppError("Recipe not found", 404);
  return recipe;
};

// ─── Admin: sees unpublished drafts too ────────────────────────────────────

export const listRecipesAdmin = async (filters: RecipeFilters, page = 1, limit = 20) => {
  const where: Record<string, unknown> = {
    ...(filters.search && { title: { contains: filters.search, mode: "insensitive" } }),
        ...(filters.isPublished !== undefined && { isPublished: filters.isPublished }),
  };

  const [total, recipes] = await Promise.all([
    prisma.recipe.count({ where }),
    prisma.recipe.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    recipes,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export const getRecipeAdmin = async (recipeId: string) => {
  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
  if (!recipe) throw new AppError("Recipe not found", 404);
  return recipe;
};

// ─── Create — drafts start unpublished by default (schema default) ────────

export const createRecipe = async (data: CreateRecipeInput) => {
  const slug = data.slug ? slugify(data.slug) : slugify(data.title);

  const existing = await prisma.recipe.findUnique({ where: { slug } });
  if (existing) throw new AppError("A recipe with this slug already exists", 409);

  return prisma.recipe.create({
    data: {
      title: data.title,
      slug,
      description: data.description,
      imageUrl: data.imageUrl,
      ingredients: data.ingredients,
      steps: data.steps,
    },
  });
};

// ─── Update ─────────────────────────────────────────────────────────────────

export const updateRecipe = async (recipeId: string, data: UpdateRecipeInput) => {
  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
  if (!recipe) throw new AppError("Recipe not found", 404);

  let slug: string | undefined;
  if (data.slug) {
    slug = slugify(data.slug);
    const dup = await prisma.recipe.findUnique({ where: { slug } });
    if (dup && dup.id !== recipeId) {
      throw new AppError("A recipe with this slug already exists", 409);
    }
  }

  return prisma.recipe.update({
    where: { id: recipeId },
    data: {
      title: data.title,
      slug,
      description: data.description,
      imageUrl: data.imageUrl,
      ingredients: data.ingredients,
      steps: data.steps,
    },
  });
};

// ─── Publish toggle ─────────────────────────────────────────────────────────

export const setRecipePublished = async (recipeId: string, isPublished: boolean) => {
  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
  if (!recipe) throw new AppError("Recipe not found", 404);

  return prisma.recipe.update({ where: { id: recipeId }, data: { isPublished } });
};

// ─── Delete — safe as a real hard delete: nothing else references a Recipe ─

export const deleteRecipe = async (recipeId: string) => {
  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
  if (!recipe) throw new AppError("Recipe not found", 404);

  await prisma.recipe.delete({ where: { id: recipeId } });
};