import { v2 as cloudinary } from "cloudinary";
import { AppError } from "../utils/error-handler.ts";

let configured = false;

// Set up on first use rather than at startup, so a missing setting gives a clear
// error when someone uploads, instead of stopping the whole server from starting.
export const getCloudinary = () => {
  if (!configured) {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      throw new AppError("Image uploads are not configured on the server", 500);
    }

    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
};