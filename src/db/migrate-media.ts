import { loadLocalEnv } from "./env";
loadLocalEnv();

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

const LEGACY_DEMO_STORAGE = "d:/laragon/www/smecone-music/database/demo-storage";
const LEGACY_PUBLIC_IMAGES = "d:/laragon/www/smecone-music/public/images";
const MANIFEST_PATH = path.join(process.cwd(), "src/db/media-manifest.json");

type MediaEntry = {
  url: string;
  publicId: string;
};

type Manifest = Record<string, MediaEntry>;

function configureCloudinary() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials missing. Please fill NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local."
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

function loadManifest(): Manifest {
  if (!existsSync(MANIFEST_PATH)) return {};
  try {
    return JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as Manifest;
  } catch {
    return {};
  }
}

async function uploadFile(
  localPath: string,
  key: string,
  folder: string,
  manifest: Manifest
) {
  if (manifest[key]?.url && manifest[key]?.publicId) {
    return false;
  }

  const baseName = path.basename(localPath, path.extname(localPath));
  const result = await cloudinary.uploader.upload(localPath, {
    folder,
    public_id: baseName,
    overwrite: false,
    unique_filename: false,
    resource_type: "image",
  });

  manifest[key] = {
    url: result.secure_url,
    publicId: result.public_id,
  };

  return true;
}

async function main() {
  configureCloudinary();

  const manifest = loadManifest();
  const categories = ["divisions", "members", "galleries", "instruments"] as const;
  let uploadedCount = 0;
  let skippedCount = 0;

  // 1. Migrate database/demo-storage assets
  for (const category of categories) {
    const dir = path.join(LEGACY_DEMO_STORAGE, category);
    if (!existsSync(dir)) {
      console.warn(`Skipping missing directory: ${dir}`);
      continue;
    }

    const files = readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const key = `${category}/${file}`;
      const didUpload = await uploadFile(
        fullPath,
        key,
        `smecone-music/${category}`,
        manifest
      );
      if (didUpload) {
        uploadedCount++;
        console.log(`Uploaded ${key}`);
      } else {
        skippedCount++;
      }
    }
  }

  // 2. Migrate branding assets from public/images
  if (existsSync(LEGACY_PUBLIC_IMAGES)) {
    const files = readdirSync(LEGACY_PUBLIC_IMAGES);
    for (const file of files) {
      const fullPath = path.join(LEGACY_PUBLIC_IMAGES, file);
      const key = `branding/${file}`;
      const didUpload = await uploadFile(
        fullPath,
        key,
        "smecone-music/branding",
        manifest
      );
      if (didUpload) {
        uploadedCount++;
        console.log(`Uploaded ${key}`);
      } else {
        skippedCount++;
      }
    }
  }

  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), "utf8");
  console.log(
    `Media migration complete! Uploaded: ${uploadedCount}, Cached/Skipped: ${skippedCount}, Total in manifest: ${Object.keys(manifest).length}`
  );
}

main().catch((err) => {
  console.error("Media migration failed:", err);
  process.exit(1);
});
