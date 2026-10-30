import { prisma } from "../constants/index.ts";
import { AppError } from "../utils/error-handler.ts";
import {
  addDays,
  dayStart,
  daysBetween,
  monthStart,
  nairobiDate,
  weekStart,
} from "../utils/nairobi-dates.ts";
import type {
  AnalyticsInterval,
  AnalyticsOverview,
  PeriodTotals,
  SalesPoint,
  TopProduct,
} from "../types/analytics.ts";
import type { OrderStatus } from "../types/order.ts";

const MAX_DAYS = 366;
const TOP_PRODUCTS_LIMIT = 5;

// Short ranges are shown day by day; longer ones are grouped so charts stay readable.
const pickInterval = (days: number): AnalyticsInterval =>
  days <= 62 ? "day" : days <= 190 ? "week" : "month";

// Revenue counts every order that isn't cancelled (pending ones included).
const countedOrders = (start: Date, end: Date) => ({
  status: { not: "CANCELLED" as const },
  createdAt: { gte: start, lt: end },
});

const periodTotals = async (start: Date, end: Date): Promise<PeriodTotals> => {
  const where = countedOrders(start, end);

  const [orders, items] = await Promise.all([
    prisma.order.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: { _all: true },
    }),
    prisma.orderItem.aggregate({
      where: { order: where },
      _sum: { quantity: true },
    }),
  ]);

  const revenue = Number(orders._sum.totalAmount ?? 0);
  const count = orders._count._all;

  return {
    revenue,
    orders: count,
    averageOrderValue: count > 0 ? Math.round(revenue / count) : 0,
    itemsSold: items._sum.quantity ?? 0,
  };
};

export const getOverview = async (from: string, to: string): Promise<AnalyticsOverview> => {
  const days = daysBetween(from, to) + 1;
  if (days < 1) throw new AppError("The start date must be on or before the end date", 400);
  if (days > MAX_DAYS) throw new AppError(`Choose a range of ${MAX_DAYS} days or fewer`, 400);

  const interval = pickInterval(days);
  const previousTo = addDays(from, -1);
  const previousFrom = addDays(from, -days);

  // The range covers whole Nairobi days: from midnight on `from` up to (not including)
  // midnight after `to`.
  const start = dayStart(from);
  const end = dayStart(addDays(to, 1));
  const where = countedOrders(start, end);

  const [current, previous, statusRows, orderRows, itemGroups] = await Promise.all([
    periodTotals(start, end),
    periodTotals(dayStart(previousFrom), start),
    prisma.order.groupBy({
      by: ["status"],
      where: { createdAt: { gte: start, lt: end } },
      _count: { _all: true },
    }),
    prisma.order.findMany({ where, select: { createdAt: true, totalAmount: true } }),
    prisma.orderItem.groupBy({
      by: ["variantId"],
      where: { order: where },
      _sum: { quantity: true, subtotal: true },
    }),
  ]);

  // ─── Orders by status ───────────────────────────────────────────────────
  const statusBreakdown: Record<OrderStatus, number> = {
    PENDING: 0,
    CONFIRMED: 0,
    OUT_FOR_DELIVERY: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };
  for (const row of statusRows) statusBreakdown[row.status] = row._count._all;

  // ─── Sales over time: an empty bucket for every day/week/month, then fill ─
  const bucketOf = (date: string) =>
    interval === "day" ? date : interval === "week" ? weekStart(date) : monthStart(date);

  const buckets = new Map<string, SalesPoint>();
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const key = bucketOf(day);
    if (!buckets.has(key)) buckets.set(key, { date: key, revenue: 0, orders: 0 });
  }
  for (const order of orderRows) {
    const bucket = buckets.get(bucketOf(nairobiDate(order.createdAt)));
    if (bucket) {
      bucket.revenue += Number(order.totalAmount);
      bucket.orders += 1;
    }
  }

  // ─── Top products: sizes are grouped up to their product ────────────────
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: itemGroups.map((group) => group.variantId) } },
    select: { id: true, productId: true, product: { select: { name: true } } },
  });
  const variantInfo = new Map(variants.map((variant) => [variant.id, variant]));

  const perProduct = new Map<string, TopProduct>();
  for (const group of itemGroups) {
    const variant = variantInfo.get(group.variantId);
    if (!variant) continue;

    const entry = perProduct.get(variant.productId) ?? {
      productId: variant.productId,
      name: variant.product.name,
      quantity: 0,
      revenue: 0,
    };
    entry.quantity += group._sum.quantity ?? 0;
    entry.revenue += Number(group._sum.subtotal ?? 0);
    perProduct.set(variant.productId, entry);
  }
  const topProducts = [...perProduct.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, TOP_PRODUCTS_LIMIT);

  return {
    range: { from, to, days, interval, previousFrom, previousTo },
    current,
    previous,
    statusBreakdown,
    series: [...buckets.values()],
    topProducts,
  };
};