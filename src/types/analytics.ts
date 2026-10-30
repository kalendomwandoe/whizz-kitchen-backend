import type { OrderStatus } from "./order.ts";

export type AnalyticsInterval = "day" | "week" | "month";

export interface PeriodTotals {
  revenue: number;
  orders: number;
  averageOrderValue: number;
  itemsSold: number;
}

export interface SalesPoint {
  /** The first day of the day, week (Monday) or month this point covers: "2026-10-30". */
  date: string;
  revenue: number;
  orders: number;
}

export interface TopProduct {
  productId: string;
  name: string;
  quantity: number;
  revenue: number;
}

export interface AnalyticsOverview {
  range: {
    from: string;
    to: string;
    days: number;
    interval: AnalyticsInterval;
    previousFrom: string;
    previousTo: string;
  };
  current: PeriodTotals;
  /** The period of the same length immediately before this one. */
  previous: PeriodTotals;
  /** Every order placed in the range, including cancelled ones. */
  statusBreakdown: Record<OrderStatus, number>;
  series: SalesPoint[];
  topProducts: TopProduct[];
}