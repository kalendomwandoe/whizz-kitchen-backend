export interface ProductImage {
  id: string;
  variantId: string;
  url: string;
  position: number;
  altText: string | null;
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: string;
  color: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  isComingSoon: boolean;
  images?: ProductImage[];
}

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
}

export interface ProductFilters {
  categoryId?: string;
  search?: string;
  isActive?: boolean;
}

export interface CreateProductImageInput {
  url: string;
  position?: number;
  altText?: string;
}

export interface CreateProductVariantInput {
  size: string;
  color?: string;
  price: number;
  stock?: number;
  isComingSoon?: boolean;
  images?: CreateProductImageInput[];
}

export interface CreateProductInput {
  name: string;
  slug?: string;
  description?: string;
  categoryId?: string;
  variants: CreateProductVariantInput[];
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  description?: string;
  categoryId?: string|null;
}

export interface UpdateProductVariantInput {
  size?: string;
  color?: string;
  price?: number;
  isComingSoon?: boolean;
}

export interface AddProductVariantInput {
  size: string;
  color?: string;
  price: number;
  stock?: number;
  isComingSoon?: boolean;
  images?: CreateProductImageInput[];
}