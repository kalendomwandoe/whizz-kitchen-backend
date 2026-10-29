export interface Review {
  id: string;
  productId: string;
  customerId: string | null;
  authorName: string;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: Date;
}

export interface ReviewFilters {
  productId?: string;
  isApproved?: boolean;
}

export interface CreateReviewInput {
  productId: string;
   authorName?: string; // optional: defaults to the customer's account name
  rating: number;
  comment?: string;
}