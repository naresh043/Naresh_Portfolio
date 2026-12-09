import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";

export function uploadBufferToCloudinary(buffer, options = {}) {
  if (!isCloudinaryConfigured()) {
    const err = new Error(
      "Cloudinary is not configured. Set CLOUDINARY_* variables in server/.env."
    );
    err.statusCode = 503;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "naresh_portfolio",
        resource_type: options.resourceType || "auto",
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );
    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId, resourceType = "image") {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.warn("Cloudinary delete warning:", err.message);
  }
}
