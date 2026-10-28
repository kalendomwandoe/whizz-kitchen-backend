import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as recipeHandler from "../handlers/recipe-handler.ts";
import { RecipeFilters, CreateRecipeInput, UpdateRecipeInput } from "../types/recipe.ts";

const parsePagination = (req: AuthRequest) => ({
  page: req.query.page ? Number(req.query.page) : undefined,
  limit: req.query.limit ? Number(req.query.limit) : undefined,
});

export const listPublic = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = parsePagination(req);
    const filters: RecipeFilters = { search: req.query.search as string | undefined };
    const result = await recipeHandler.listRecipesPublic(filters, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getPublic = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
     const {idOrSlug} = req.params;
    if (typeof idOrSlug !== "string") {
      throw new Error("Invalid recipe identifier");
    }
    const recipe = await recipeHandler.getRecipePublic(idOrSlug);
    res.status(200).json({ success: true, data: recipe });
  } catch (err) {
    next(err);
  }
};

export const listAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = parsePagination(req);
        const filters: RecipeFilters = {
      search: req.query.search as string | undefined,
      isPublished:
        req.query.isPublished === "true"
          ? true
          : req.query.isPublished === "false"
            ? false
            : undefined,
    };
    const result = await recipeHandler.listRecipesAdmin(filters, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid recipe identifier");
    }
    const recipe = await recipeHandler.getRecipeAdmin(id);
    res.status(200).json({ success: true, data: recipe });
  } catch (err) {
    next(err);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const recipe = await recipeHandler.createRecipe(req.body as CreateRecipeInput);
    res.status(201).json({ success: true, data: recipe });
  } catch (err) {
    next(err);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
     const {id} = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid recipe identifier");
    }
    const recipe = await recipeHandler.updateRecipe(
      id,
      req.body as UpdateRecipeInput,
    );
    res.status(200).json({ success: true, data: recipe });
  } catch (err) {
    next(err);
  }
};

export const setPublished = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {id} = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid recipe identifier");
    }
    const recipe = await recipeHandler.setRecipePublished(
      id,
      req.body.isPublished as boolean,
    );
    res.status(200).json({ success: true, data: recipe });
  } catch (err) {
    next(err);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
        const {id} = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid recipe identifier");
    }
    await recipeHandler.deleteRecipe(id);
    res.status(200).json({ success: true, data: { message: "Recipe deleted" } });
  } catch (err) {
    next(err);
  }
};