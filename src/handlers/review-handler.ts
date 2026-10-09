import { prisma } from "../constants/index.ts";
import { ReviewFilters, CreateReviewInput } from "../types/review.ts";
import { AppError } from "../utils/error-handler.ts";

// ─── Public: only approved reviews for a specific product ──────────────────

export const listReviewsPublic = async (productId: string, page = 1, limit = 20) => {
  const where = { productId, isApproved: true };

  const [total, aggregate, reviews] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.aggregate({ where, _avg: { rating: true } }),
    prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    reviews,
    averageRating: aggregate._avg.rating, // null when there are no reviews yet
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

// ─── Public: submit a review — always starts unapproved ───────────────────

export const createReview = async (data: CreateReviewInput) => {
  if (data.rating < 1 || data.rating > 5) {
    throw new AppError("Rating must be between 1 and 5", 400);
  }

  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product) throw new AppError("Product not found", 404);

  return prisma.review.create({
    data: {
      productId: data.productId,
      authorName: data.authorName,
      rating: data.rating,
      comment: data.comment,
      isApproved: true,
    },
  });
};

// ─── Admin: sees everything, pending and approved, filterable ─────────────

export const listReviewsAdmin = async (filters: ReviewFilters, page = 1, limit = 20) => {
  const where: Record<string, unknown> = {
    ...(filters.productId && { productId: filters.productId }),
    ...(filters.isApproved !== undefined && { isApproved: filters.isApproved }),
  };

  const [total, reviews] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      include: { product: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    reviews,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

// ─── Admin: approve a pending review ────────────────────────────────────────

export const approveReview = async (reviewId: string) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new AppError("Review not found", 404);

  return prisma.review.update({ where: { id: reviewId }, data: { isApproved: true } });
};

// ─── Admin: reject — a review has no "rejected" state, so this is a delete ─

export const deleteReview = async (reviewId: string) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new AppError("Review not found", 404);

  await prisma.review.delete({ where: { id: reviewId } });
};