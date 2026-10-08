import { prisma } from "../constants/index.ts";
import { CartIdentity } from "../types/cart.ts";
import {
  CheckoutInput,
  OrderFilters,
  UpdateOrderStatusInput,
  TrackOrderInput,
} from "../types/order.ts";
import { sendPushToAllAdmins } from "./push-subscription-handler.ts";
import { AppError } from "../utils/error-handler.ts";

const orderInclude = { items: true } as const;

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

  // Best-effort — a failed push notification should never undo or fail
  // an already-successful order.
  try {
    await sendPushToAllAdmins(
      `New order #${order.orderNumber}`,
      `${order.items.length} item(s) — KES ${order.totalAmount}`,
    );
  } catch {
    // swallow
  }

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

export const listOrdersAdmin = async (filters: OrderFilters, page = 1, limit = 20) => {
  const where: Record<string, unknown> = {
    ...(filters.status && { status: filters.status }),
    ...(filters.customerId && { customerId: filters.customerId }),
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
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: orderInclude });
  if (!order) throw new AppError("Order not found", 404);
  return order;
};

export const updateOrderStatus = async (orderId: string, data: UpdateOrderStatusInput) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError("Order not found", 404);

  return prisma.order.update({ where: { id: orderId }, data: { status: data.status } });
};