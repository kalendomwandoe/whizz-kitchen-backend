import { getCloudinary } from "../lib/cloudinary.ts";
import { AppError } from "../utils/error-handler.ts";
import type { UploadKind, UploadedImage } from "../types/upload.ts";

export const uploadImage = (file: Express.Multer.File, kind: UploadKind) =>
  new Promise<UploadedImage>((resolve, reject) => {
    const cloudinary = getCloudinary();

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `whizz-kitchen/${kind}`,
        resource_type: "image",
        // Cloudinary checks the real contents of the file, not just what the browser claimed.
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        // Applied before storing: anything bigger than 1600px is scaled down, never enlarged.
        transformation: [{ width: 1600, height: 1600, crop: "limit" }],
      },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary upload failed:", error);
          // Cloudinary answers 400 when the bytes are not a real image.
          if (error?.http_code === 400) {
            return reject(new AppError("That file isn't a valid image", 400));
          }
          return reject(new AppError("Could not upload the image. Please try again.", 502));
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      },
    );

    // Push the photo's bytes into the upload and close the stream.
    stream.end(file.buffer);
  });