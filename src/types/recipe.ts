export interface Recipe {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  ingredients: string[];
  steps: string[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecipeFilters {
  search?: string;
    isPublished?: boolean;
}

export interface CreateRecipeInput {
  title: string;
  slug?: string; // auto-generated from title if omitted
  description?: string;
  imageUrl?: string;
  ingredients: string[];
  steps: string[];
}

export interface UpdateRecipeInput {
  title?: string;
  slug?: string;
  description?: string;
  imageUrl?: string | null;
  ingredients?: string[];
  steps?: string[];
}