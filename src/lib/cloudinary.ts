import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export type CloudinaryFolder =
  | "smecone-music/galleries"
  | "smecone-music/instruments"
  | "smecone-music/members"
  | "smecone-music/divisions"
  | "smecone-music/letters/borrowings"
  | "smecone-music/letters/bookings";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Generate a signed upload payload for direct browser-to-Cloudinary uploads.
 */
export function createSignedUploadParams(params: {
  folder: CloudinaryFolder;
  resourceType?: "image" | "raw" | "auto";
  publicId?: string;
}) {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary belum dikonfigurasi lengkap (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)."
    );
  }

  const timestamp = Math.round(Date.now() / 1000);
  const signParams: Record<string, string | number> = {
    timestamp,
    folder: params.folder,
  };

  if (params.publicId) {
    signParams.public_id = params.publicId;
  }

  const signature = cloudinary.utils.api_sign_request(
    signParams,
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    signature,
    timestamp,
    folder: params.folder,
    resourceType: params.resourceType ?? "auto",
    apiKey: process.env.CLOUDINARY_API_KEY!,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
  };
}

/**
 * Delete an asset from Cloudinary safely without crashing caller if missing.
 */
export async function deleteCloudinaryAsset(
  publicId?: string | null,
  resourceType: "image" | "raw" | "video" = "image"
): Promise<boolean> {
  if (!publicId || !isCloudinaryConfigured()) {
    return false;
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result?.result === "ok" || result?.result === "not found";
  } catch (err) {
    console.error("Failed deleting Cloudinary asset:", publicId, err);
    return false;
  }
}

/**
 * Build an optimized Cloudinary delivery URL with f_auto, q_auto.
 */
export function optimizeCloudinaryUrl(
  url: string,
  options?: { width?: number; height?: number; crop?: "fill" | "limit" | "fit" }
): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const transforms = ["f_auto", "q_auto"];
  if (options?.width) transforms.push(`w_${options.width}`);
  if (options?.height) transforms.push(`h_${options.height}`);
  if (options?.crop) transforms.push(`c_${options.crop}`);

  return url.replace("/upload/", `/upload/${transforms.join(",")}/`);
}

export { cloudinary };
