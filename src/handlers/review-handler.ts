import { prisma } from "../constants/index.ts";
import { ReviewFilters, CreateReviewInput } from "../types/review.ts";
import { AppError } from "../utils/error-handler.ts";
import { sendPushToAllAdmins } from "./push-subscription-handler.ts";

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

// ─── Who may review: a customer who ordered THIS product (and didn't cancel) ─

const hasPurchased = async (customerId: string, productId: string) => {
  const orders = await prisma.order.count({
    where: {
      customerId,
      status: { not: "CANCELLED" },
      // At least one item in the order belongs to this product.
      items: { some: { variant: { productId } } },
    },
  });
  return orders > 0;
};

// The storefront asks this first, so it can show the right message before
// the customer writes anything.
export const getReviewEligibility = async (customerId: string, productId: string) => ({
  canReview: await hasPurchased(customerId, productId),
});

// ─── Customers: post a review — published immediately ─────────────────────

export const createReview = async (customerId: string, data: CreateReviewInput) => {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) {
    throw new AppError("Your account could not be found. Please log in again.", 401);
  }

    if (!(await hasPurchased(customerId, data.productId))) {
    throw new AppError("You can only review products you have purchased.", 403);
  }

  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product) throw new AppError("Product not found", 404);

  const review = await prisma.review.create({
    data: {
      productId: data.productId,
      customerId,
      authorName: data.authorName?.trim() || customer.name,
      rating: data.rating,
      comment: data.comment,
      isApproved: true,
    },
  });

  // Alert the admins' devices. Not awaited, and a failure never affects the
  // customer: their review is already saved.
  const stars = "★".repeat(review.rating);
  const snippet = review.comment
    ? ` — “${review.comment.slice(0, 80)}${review.comment.length > 80 ? "…" : ""}”`
    : "";
  void sendPushToAllAdmins(
    `New review: ${stars}`,
    `${review.authorName} on ${product.name}${snippet}`,
    "/reviews",
  ).catch(() => {});

  return review;
};

// ─── Admin: sees everything, hidden and visible, filterable ───────────────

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

// ─── Admin: hide or show a review in the shop ──────────────────────────────

export const setReviewApproval = async (reviewId: string, isApproved: boolean) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new AppError("Review not found", 404);

  return prisma.review.update({
    where: { id: reviewId },
    data: { isApproved },
    include: { product: { select: { id: true, name: true } } },
  });
};

// ─── Admin: delete permanently ──────────────────────────────────────────────

export const deleteReview = async (reviewId: string) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new AppError("Review not found", 404);

  await prisma.review.delete({ where: { id: reviewId } });
};