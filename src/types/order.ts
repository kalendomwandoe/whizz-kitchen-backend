export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface Order {
  id: string;
  orderNumber: number;
  status: OrderStatus;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  productName: string;
  variantSize: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

// Items are NOT sent here — they come from the caller's persisted cart.
export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
}

export interface OrderFilters {
  status?: OrderStatus;
  customerId?: string;
  /** Free text: matches order number, customer name or phone. */
  search?: string;
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
}

export interface TrackOrderInput {
  orderNumber: number;
  customerPhone: string;
}


export type OrderStatusCounts = Record<OrderStatus | "ALL", number>;