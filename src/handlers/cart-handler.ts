import { prisma } from "../constants/index.ts";
import { CartIdentity, AddCartItemInput, UpdateCartItemInput } from "../types/cart.ts";
import { AppError } from "../utils/error-handler.ts";

const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          images: { orderBy: { position: "asc" as const } },
          product: { select: { id: true, name: true, isActive: true, slug: true } },
        },
      },
    },
  },
} as const;

// Find-or-create — the one function every other cart operation depends on.

const findOrCreateCart = async (identity: CartIdentity) => {
  const where = identity.customerId
    ? { customerId: identity.customerId }
    : { sessionToken: identity.sessionToken };

  let cart = await prisma.cart.findFirst({ where, include: cartInclude });

  if (!cart) {
    cart = await prisma.cart.create({
      data: identity.customerId
        ? { customerId: identity.customerId }
        : { sessionToken: identity.sessionToken },
      include: cartInclude,
    });
  }

  return cart;
};

// Get — returns the cart, creating an empty one if none exists yet.

export const getCart = async (identity: CartIdentity) => {
  return findOrCreateCart(identity);
};

// Add item — increments quantity if the variant is already in the cart,
// matching the @@unique([cartId, variantId]) constraint's intent.

export const addItem = async (identity: CartIdentity, data: AddCartItemInput) => {
  if (data.quantity <= 0) {
    throw new AppError("Quantity must be a positive number", 400);
  }

  const variant = await prisma.productVariant.findUnique({ where: { id: data.variantId } });
  if (!variant || !variant.isActive) {
    throw new AppError("This product size is not available", 404);
  }
  if (variant.stock < data.quantity) {
    throw new AppError(`Only ${variant.stock} left in stock`, 400);
  }

  const cart = await findOrCreateCart(identity);

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: data.variantId } },
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + data.quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, variantId: data.variantId, quantity: data.quantity },
    });
  }

  return prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
};

// Update quantity — a direct set, not a delta (unlike stock movements,
// which are intentionally deltas — a cart quantity is just "how many
// of this the shopper currently wants," which the frontend already
// knows and is simply confirming).

export const updateItemQuantity = async (
  identity: CartIdentity,
  itemId: string,
  data: UpdateCartItemInput,
) => {
  if (data.quantity <= 0) {
    throw new AppError("Quantity must be a positive number", 400);
  }

  const cart = await findOrCreateCart(identity);
  const item = cart.items.find((i) => i.id === itemId);
  if (!item) throw new AppError("Item not found in cart", 404);

  if (item.variant.stock < data.quantity) {
    throw new AppError(`Only ${item.variant.stock} left in stock`, 400);
  }

  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity: data.quantity } });

  return prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
};

// Remove one item

export const removeItem = async (identity: CartIdentity, itemId: string) => {
  const cart = await findOrCreateCart(identity);
  const item = cart.items.find((i) => i.id === itemId);
  if (!item) throw new AppError("Item not found in cart", 404);

  await prisma.cartItem.delete({ where: { id: itemId } });

  return prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
};

// Clear entire cart — used after a successful checkout, and available
// as a direct "empty my cart" action too.

export const clearCart = async (identity: CartIdentity) => {
  const cart = await findOrCreateCart(identity);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  return prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
};