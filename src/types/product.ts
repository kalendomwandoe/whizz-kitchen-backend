export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  categoryId: string | null;
  createdAt: Date;
  updatedAt: Date;
  variants?: ProductVariant[];
  images?: ProductImage[];
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: string;
  price: number;
  stock: number;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  position: number;
  altText: string | null;
}

export interface ProductFilters {
  categoryId?: string;
  search?: string;
}

export interface CreateProductVariantInput {
  size: string;
  price: number;
  stock?: number; // initial stock — not a "movement", the starting state
}

export interface CreateProductImageInput {
  url: string;
  position?: number;
  altText?: string;
}

export interface CreateProductInput {
  name: string;
  slug?: string;
  description?: string;
  categoryId?: string;
  variants: CreateProductVariantInput[]; // at least one required — nothing is purchasable without one
  images?: CreateProductImageInput[];
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  description?: string;
  categoryId?: string;
}

export interface UpdateProductVariantInput {
  size?: string;
  price?: number;
  // deliberately no `stock` here — see Stock Movement, built next
}

export interface AddProductVariantInput {
  size: string;
  price: number;
  stock?: number;
}