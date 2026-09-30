export type StockMovementReason = "ORDER" | "RESTOCK" | "CORRECTION" | "SPOILAGE";

export interface StockMovement {
  id: string;
  variantId: string;
  quantity: number;
  reason: StockMovementReason;
  adminId: string | null;
  note: string | null;
  createdAt: Date;
}

export interface StockMovementFilters {
  variantId?: string;
  reason?: StockMovementReason;
}

// ORDER is deliberately excluded — that reason is only ever written by
// the order-creation flow itself, never submitted directly by an admin.
export interface CreateStockMovementInput {
  variantId: string;
  quantity: number;
  reason: "RESTOCK" | "CORRECTION" | "SPOILAGE";
  note?: string;
}