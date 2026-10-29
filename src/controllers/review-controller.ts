import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth-middleware.ts";
import * as reviewHandler from "../handlers/review-handler.ts";
import { ReviewFilters, CreateReviewInput } from "../types/review.ts";

const parsePagination = (req: AuthRequest) => ({
  page: req.query.page ? Number(req.query.page) : undefined,
  limit: req.query.limit ? Number(req.query.limit) : undefined,
});

export const listPublic = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    if (typeof productId !== "string") {
      throw new Error("Invalid product identifier");
    }
    const { page, limit } = parsePagination(req);
    const result = await reviewHandler.listReviewsPublic(productId, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

// The route guarantees a logged-in customer before this runs.
export const eligibility = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
       const result = await reviewHandler.getReviewEligibility(
      req.customer!.id,
      req.query.productId as string,
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await reviewHandler.createReview(
      req.customer!.id,
      req.body as CreateReviewInput,
    );
    res.status(201).json({
      success: true,
      data: { review, message: "Review posted" },
    });
  } catch (err) {
    next(err);
  }
};

export const listAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = parsePagination(req);
    const filters: ReviewFilters = {
      productId: req.query.productId as string | undefined,
      isApproved:
        req.query.isApproved !== undefined ? req.query.isApproved === "true" : undefined,
    };
    const result = await reviewHandler.listReviewsAdmin(filters, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const approve = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid review identifier");
    }
    const review = await reviewHandler.approveReview(id);
    res.status(200).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const setApproval = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid review identifier");
    }
    const review = await reviewHandler.setReviewApproval(id, req.body.isApproved as boolean);
    res.status(200).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new Error("Invalid review identifier");
    }
    await reviewHandler.deleteReview(id);
    res.status(200).json({ success: true, data: { message: "Review deleted" } });
  } catch (err) {
    next(err);
  }
};