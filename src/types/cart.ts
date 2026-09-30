export interface Cart {
  id: string;
  customerId: string | null;
  sessionToken: string | null;
  createdAt: Date;
  updatedAt: Date;
  items?: CartItem[];
}

export interface CartItem {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;
}

export interface CartIdentity {
  customerId?: string;
  sessionToken?: string;
}

export interface AddCartItemInput {
  variantId: string;
  quantity: number;
}

export interface UpdateCartItemInput {
  quantity: number;
}