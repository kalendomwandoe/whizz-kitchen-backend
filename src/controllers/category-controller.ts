import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as categoryHandler from "../handlers/category-handler.ts";
import { CategoryFilters, CreateCategoryInput, UpdateCategoryInput } from "../types/category.ts";

export const listCategories = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const filters: CategoryFilters = { search: req.query.search as string | undefined };
    const categories = await categoryHandler.listCategories(filters);
    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};

export const getCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { idOrSlug } = req.params;
    if(typeof idOrSlug !== "string") {
      throw new Error("Invalid category identifier");
    }
    const category = await categoryHandler.getCategory(idOrSlug);
    res.status(200).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const category = await categoryHandler.createCategory(req.body as CreateCategoryInput);
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if(typeof id !== "string") {
      throw new Error("Invalid category identifier");
    }
    const category = await categoryHandler.updateCategory(
     id,
      req.body as UpdateCategoryInput,
    );
    res.status(200).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if(typeof id !== "string") {
      throw new Error("Invalid category identifier");
    }
    await categoryHandler.deleteCategory(id);
    res.status(200).json({ success: true, data: { message: "Category deleted" } });
  } catch (err) {
    next(err);
  }
};