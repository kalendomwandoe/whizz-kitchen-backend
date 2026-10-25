import { prisma } from "../constants/index.ts";
import { CartIdentity } from "../types/cart.ts";
import {
  CheckoutInput,
  OrderFilters,
  OrderStatus,
  UpdateOrderStatusInput,
  TrackOrderInput,
  OrderStatusCounts,
} from "../types/order.ts";
import { sendPushToAllAdmins } from "./push-subscription-handler.ts";
import { AppError } from "../utils/error-handler.ts";

const orderInclude = { items: true } as const;


// Used only when ONE order is opened in the admin: each item also carries
// its product's first photo. The list doesn't need photos, so it keeps the lighter orderInclude.
const orderDetailInclude = {
  items: {
    include: {
      variant: {
        select: {
          images: {
            orderBy: { position: "asc" as const },
            take: 1,
            select: { url: true, altText: true },
          },
        },
      },
    },
  },
} as const;

// Which statuses an order may move to, from each status. Anything not listed is refused.
// DELIVERED and CANCELLED are final: nothing may follow them.
// Cancelling is only possible before the order leaves the kitchen.
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["OUT_FOR_DELIVERY", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

// "OUT_FOR_DELIVERY" becomes "out for delivery" for readable error messages.
const statusLabel = (status: OrderStatus) => status.replace(/_/g, " ").toLowerCase();

// ─── Checkout ───────────────────────────────────────────────────────────────

export const checkout = async (identity: CartIdentity, data: CheckoutInput) => {
  const cart = await prisma.cart.findFirst({
    where: identity.customerId
      ? { customerId: identity.customerId }
      : { sessionToken: identity.sessionToken },
    include: { items: true },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError("Your cart is empty", 400);
  }

  const order = await prisma.$transaction(async (tx) => {
    let totalAmount = 0;
    const orderItemsData: {
      variantId: string;
      productName: string;
      variantSize: string;
      unitPrice: number;
      quantity: number;
      subtotal: number;
    }[] = [];

    // First pass: validate everything, using a fresh read of each
    // variant — the cart's own stock check was only a UX nicety at
    // add-to-cart time; this is the real, authoritative check.
    for (const cartItem of cart.items) {
      const variant = await tx.productVariant.findUnique({
        where: { id: cartItem.variantId },
        include: { product: true },
      });

      if (!variant || !variant.isActive) {
        throw new AppError("One of your cart items is no longer available", 400);
      }
      if (variant.stock < cartItem.quantity) {
        throw new AppError(
          `Only ${variant.stock} left of ${variant.product.name} (${variant.size})`,
          400,
        );
      }

      const unitPrice = Number(variant.price);
      const subtotal = unitPrice * cartItem.quantity;
      totalAmount += subtotal;

      orderItemsData.push({
        variantId: variant.id,
        productName: variant.product.name,
        variantSize: variant.color ? `${variant.size} – ${variant.color}` : variant.size,
        unitPrice,
        quantity: cartItem.quantity,
        subtotal,
      });
    }

    const newOrder = await tx.order.create({
      data: {
        customerId: identity.customerId ?? null,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        deliveryAddress: data.deliveryAddress,
        totalAmount,
        items: { create: orderItemsData },
      },
      include: orderInclude,
    });

    // Second pass: atomic, conditional stock decrement per item — this
    // is what actually closes the race between two simultaneous
    // checkouts fighting over the last unit. If the condition fails,
    // count comes back 0 and we abort the whole transaction.
    for (const oi of orderItemsData) {
      const result = await tx.productVariant.updateMany({
        where: { id: oi.variantId, stock: { gte: oi.quantity } },
        data: { stock: { decrement: oi.quantity } },
      });

      if (result.count === 0) {
        throw new AppError(
          `${oi.productName} (${oi.variantSize}) sold out while processing your order`,
          409,
        );
      }

      await tx.stockMovement.create({
        data: {
          variantId: oi.variantId,
          quantity: -oi.quantity,
          reason: "ORDER",
          adminId: null,
          note: `Order #${newOrder.orderNumber}`,
        },
      });
    }

    // The cart has now become a real order — clear it.
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });

    // Best-effort and NOT awaited: the customer must never wait on Google's or
  // Apple's push servers, and a failed push must never undo a successful order.
  void sendPushToAllAdmins(
    `New order #${order.orderNumber}`,
    `${order.customerName} · ${order.items.length} item(s) · KES ${Number(order.totalAmount).toLocaleString("en-US")}`,
    `/orders/${order.id}`,
  ).catch(() => {});

  return order;
};

// ─── Public: guest order tracking ───────────────────────────────────────────

export const trackOrder = async (data: TrackOrderInput) => {
  const order = await prisma.order.findFirst({
    where: { orderNumber: data.orderNumber, customerPhone: data.customerPhone },
    include: orderInclude,
  });
  if (!order) throw new AppError("Order not found", 404);
  return order;
};

// ─── Customer: own order history ───────────────────────────────────────────

export const listMyOrders = async (customerId: string, page = 1, limit = 20) => {
  const where = { customerId };

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return { orders, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

export const getMyOrderById = async (customerId: string, orderId: string) => {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: orderInclude });
  if (!order || order.customerId !== customerId) {
    throw new AppError("Order not found", 404);
  }
  return order;
};

// ─── Admin: full visibility ─────────────────────────────────────────────────

// Kenyan numbers get typed many ways: 0712 345 678, +254712345678, 254712345678.
// We strip everything that isn't a digit, then drop the leading 0 or 254 so all of
// them reduce to the same core digits: 712345678.
const phoneSearchDigits = (raw: string): string => {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("254")) digits = digits.slice(3);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  return digits;
};

export const listOrdersAdmin = async (filters: OrderFilters, page = 1, limit = 20) => {
  const search = filters.search?.trim();
  const searchConditions: Record<string, unknown>[] = [];

  if (search) {
    // 1. Customer name, ignoring upper/lower case
    searchConditions.push({ customerName: { contains: search, mode: "insensitive" } });

    // 2. Order number: "1042" or "#1042" (capped at 9 digits so it fits a database Int)
    if (/^#?\d{1,9}$/.test(search)) {
      searchConditions.push({ orderNumber: Number(search.replace("#", "")) });
    }

    // 3. Phone: compare digits only, so spaces, dashes and +254 never get in the way
    const phoneDigits = phoneSearchDigits(search);
    if (phoneDigits.length >= 3) {
      const matches = await prisma.$queryRaw<{ id: string }[]>`
        SELECT id FROM orders
        WHERE regexp_replace("customerPhone", '[^0-9]', '', 'g') LIKE ${"%" + phoneDigits + "%"}
        LIMIT 500
      `;
      if (matches.length > 0) {
        searchConditions.push({ id: { in: matches.map((m) => m.id) } });
      }
    }
  }

  const where: Record<string, unknown> = {
    ...(filters.status && { status: filters.status }),
    ...(filters.customerId && { customerId: filters.customerId }),
    ...(searchConditions.length > 0 && { OR: searchConditions }),
  };

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return { orders, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

export const getOrderAdmin = async (orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: orderDetailInclude,
  });
  if (!order) throw new AppError("Order not found", 404);
  return order;
};
export const updateOrderStatus = async (
  orderId: string,
  data: UpdateOrderStatusInput,
  adminId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: orderInclude });
    if (!order) throw new AppError("Order not found", 404);

    const allowed = ALLOWED_TRANSITIONS[order.status];

    if (order.status === data.status) {
      throw new AppError(`This order is already ${statusLabel(order.status)}`, 400);
    }
    if (allowed.length === 0) {
      throw new AppError(
        `This order is ${statusLabel(order.status)} and can no longer be changed`,
        400,
      );
    }
    if (!allowed.includes(data.status)) {
      throw new AppError(
        `Cannot move an order from ${statusLabel(order.status)} to ${statusLabel(data.status)}`,
        400,
      );
    }

    // Apply the change only if the order is STILL in the status we just read.
    // If another admin changed it a split second ago, count comes back 0 and
    // we stop, instead of (for example) returning the same stock twice.
    const updated = await tx.order.updateMany({
      where: { id: orderId, status: order.status },
      data: { status: data.status },
    });
    if (updated.count === 0) {
      throw new AppError("This order was just updated by someone else. Refresh and try again.", 409);
    }

    if (data.status === "CANCELLED") {
      for (const item of order.items) {
        const restored = await tx.productVariant.updateMany({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
        // The variant was deleted since the order was placed: nothing to restore.
        if (restored.count === 0) continue;

        await tx.stockMovement.create({
          data: {
            variantId: item.variantId,
            quantity: item.quantity,
            reason: "ORDER",
            adminId,
            note: `Order #${order.orderNumber} cancelled — stock returned`,
          },
        });
      }
    }

    return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: orderInclude });
  });
};


// ─── Admin: counts per status (for the dashboard tabs) ─────────────────────

export const getOrderCountsAdmin = async (): Promise<OrderStatusCounts> => {
  const grouped = await prisma.order.groupBy({
    by: ["status"],
    _count: { _all: true },
  });

  const counts: OrderStatusCounts = {
    ALL: 0,
    PENDING: 0,
    CONFIRMED: 0,
    OUT_FOR_DELIVERY: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };

  for (const row of grouped) {
    counts[row.status] = row._count._all;
    counts.ALL += row._count._all;
  }

  return counts;
};