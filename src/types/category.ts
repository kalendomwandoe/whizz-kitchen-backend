export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  createdAt: Date;
}

export interface CategoryFilters {
  search?: string;
}

export interface CreateCategoryInput {
  name: string;
  slug?: string; // auto-generated from name if omitted
  imageUrl?: string;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  imageUrl?: string | null;
}