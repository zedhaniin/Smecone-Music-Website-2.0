import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

export async function GET() {
  const host = process.env.TIDB_HOST;
  const hasDbConfig = Boolean(process.env.DATABASE_URL || host);

  if (!hasDbConfig) {
    return NextResponse.json(
      {
        status: "unconfigured",
        tidb: { connected: false, message: "TIDB_HOST atau DATABASE_URL belum diisi di .env.local" },
        cloudinary: { configured: isCloudinaryConfigured() },
      },
      { status: 503 }
    );
  }

  try {
    const result = await db.execute(sql`SELECT 1 AS ok, DATABASE() AS current_db`);
    return NextResponse.json({
      status: "ok",
      tidb: {
        connected: true,
        database: process.env.TIDB_DATABASE ?? "smecone_music",
        result: result[0],
      },
      cloudinary: {
        configured: isCloudinaryConfigured(),
        cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || null,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown TiDB error";
    return NextResponse.json(
      {
        status: "error",
        tidb: { connected: false, message },
        cloudinary: { configured: isCloudinaryConfigured() },
      },
      { status: 500 }
    );
  }
}
