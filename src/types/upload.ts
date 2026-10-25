export type UploadKind = "products" | "recipes" | "categories";

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
}