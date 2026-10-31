import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as productHandler from "../handlers/product-handler.ts";
import {
  ProductFilters,
  CreateProductInput,
  UpdateProductInput,
  UpdateProductVariantInput,
  AddProductVariantInput,
  CreateProductImageInput,
} from "../types/product.ts";

const parsePagination = (req: AuthRequest) => ({
  page: req.query.page ? Number(req.query.page) : undefined,
  limit: req.query.limit ? Number(req.query.limit) : undefined,
});

const parseFilters = (req: AuthRequest): ProductFilters => ({
  categoryId: req.query.categoryId as string | undefined,
  search: req.query.search as string | undefined,
});

export const listPublic = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = parsePagination(req);
    const result = await productHandler.listProductsPublic(parseFilters(req), page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getPublic = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {idOrSlug} = req.params;
    if (typeof idOrSlug !== "string") {
      throw new Error("Invalid product identifier");
    }
    const product = await productHandler.getProductPublic(idOrSlug);
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const listAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = parsePagination(req);
        const filters: ProductFilters = {
      ...parseFilters(req),
      isActive:
        req.query.isActive === "true" ? true : req.query.isActive === "false" ? false : undefined,
    };
    const result = await productHandler.listProductsAdmin(filters, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const getAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid product identifier");
    }
    const product = await productHandler.getProductAdmin(id);
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const product = await productHandler.createProduct(req.body as CreateProductInput);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
     const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid product identifier");
    }
    const product = await productHandler.updateProduct(
      id,
      req.body as UpdateProductInput,
    );
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const setActive = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
     const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid product identifier");
    }
    const product = await productHandler.setProductActive(
      id,
      req.body.isActive as boolean,
    );
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const addVariant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
     const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid variant identifier");
    }
    const variant = await productHandler.addVariant(
      id,
      req.body as AddProductVariantInput,
    );
    res.status(201).json({ success: true, data: variant });
  } catch (err) {
    next(err);
  }
};

export const updateVariant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: productId, variantId } = req.params;
    if (typeof productId !== "string" || typeof variantId !== "string") {
      throw new Error("Invalid product or variant identifier");
    }
    const variant = await productHandler.updateVariant(
      productId,
      variantId,
      req.body as UpdateProductVariantInput,
    );
    res.status(200).json({ success: true, data: variant });
  } catch (err) {
    next(err);
  }
};

export const setVariantActive = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: productId, variantId } = req.params;
    if (typeof productId !== "string" || typeof variantId !== "string") {
      throw new Error("Invalid product or variant identifier");
    }
    const variant = await productHandler.setVariantActive(
      productId,
      variantId,
      req.body.isActive as boolean,
    );
    res.status(200).json({ success: true, data: variant });
  } catch (err) {
    next(err);
  }
};

export const addImage = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: productId, variantId } = req.params;
    if (typeof productId !== "string" || typeof variantId !== "string") {
      throw new Error("Invalid product or variant identifier");
    }
    const image = await productHandler.addImage(
      productId,
      variantId,
      req.body as CreateProductImageInput,
    );
    res.status(201).json({ success: true, data: image });
  } catch (err) {
    next(err);
  }
};

export const removeImage = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: productId, variantId, imageId } = req.params;
    if (
      typeof productId !== "string" ||
      typeof variantId !== "string" ||
      typeof imageId !== "string"
    ) {
      throw new Error("Invalid product, variant or image identifier");
    }
    await productHandler.removeImage(productId, variantId, imageId);
    res.status(200).json({ success: true, data: { message: "Image removed" } });
  } catch (err) {
    next(err);
  }
};


export const deletionImpact = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid route parameter");
    }
    const impact = await productHandler.getDeletionImpact(id);
    res.status(200).json({ success: true, data: impact });
  } catch (err) {
    next(err);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid route parameter");
    }
    await productHandler.deleteProduct(id);
    res.status(200).json({ success: true, data: { message: "Product deleted" } });
  } catch (err) {
    next(err);
  }
};