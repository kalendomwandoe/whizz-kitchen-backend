import { prisma } from "../constants/index.ts";
import { StockMovementFilters, CreateStockMovementInput } from "../types/stock-movement.ts";
import { AppError } from "../utils/error-handler.ts";

// List — audit trail, admin only. Filterable by variant (to answer "what
// happened to this specific size's stock") or by reason (to answer
// "show me everything written off as spoilage").

export const listStockMovements = async (
  filters: StockMovementFilters,
  page = 1,
  limit = 20,
) => {
  const where: Record<string, unknown> = {
    ...(filters.variantId && { variantId: filters.variantId }),
    ...(filters.reason && { reason: filters.reason }),
  };

  const [total, movements] = await Promise.all([
    prisma.stockMovement.count({ where }),
    prisma.stockMovement.findMany({
      where,
      include: {
                variant: {
          select: { id: true, size: true, color: true, product: { select: { name: true } } },
        },
        admin: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    movements,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

// Create — the only mutation this handler exposes. This is the sole
// place, other than order creation later, where ProductVariant.stock
// is allowed to change. Both writes happen in one transaction: if
// either fails, neither is applied.

export const createStockMovement = async (
  data: CreateStockMovementInput,
  adminId: string,
) => {
  if (data.reason === "RESTOCK" && data.quantity <= 0) {
    throw new AppError("RESTOCK quantity must be positive", 400);
  }
  if (data.reason === "SPOILAGE" && data.quantity >= 0) {
    throw new AppError("SPOILAGE quantity must be negative", 400);
  }
  if (data.quantity === 0) {
    throw new AppError("Quantity cannot be zero", 400);
  }

    return prisma.$transaction(async (tx) => {
    const variant = await tx.productVariant.findUnique({ where: { id: data.variantId } });
    if (!variant) throw new AppError("Variant not found", 404);

    // The database applies the change itself, and only if the stock won't drop
    // below zero. (Reading the stock, adding in code and writing it back could
    // overwrite a customer order that arrived in between.)
    const updated = await tx.productVariant.updateMany({
      where: { id: data.variantId, stock: { gte: Math.max(0, -data.quantity) } },
      data: { stock: { increment: data.quantity } },
    });
    if (updated.count === 0) {
      throw new AppError(
        `This movement would result in negative stock (current: ${variant.stock}, change: ${data.quantity})`,
        400,
      );
    }

    return tx.stockMovement.create({
      data: {
        variantId: data.variantId,
        quantity: data.quantity,
        reason: data.reason,
        adminId,
        note: data.note,
      },
    });
  });
};

// ─────────────────────────────────────────────────────────
// NOTE FOR LATER: when the Order handler is built, it will need its
// own internal function here — something like recordOrderStockMovement,
// called from inside order creation, writing reason: "ORDER" with a
// negative quantity and adminId: null (system-initiated, not an admin
// action). Deliberately not built yet — no route exists to call it
// prematurely, and its exact shape depends on how order creation
// structures its own transaction.
// ─────────────────────────────────────────────────────────