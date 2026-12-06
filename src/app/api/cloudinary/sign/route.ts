import { NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth";
import {
  CloudinaryFolder,
  createSignedUploadParams,
} from "@/lib/cloudinary";
import { hasPermission } from "@/lib/rbac";

const ALLOWED_MEMBER_FOLDERS: CloudinaryFolder[] = [
  "smecone-music/letters/borrowings",
  "smecone-music/letters/bookings",
];

const ADMIN_FOLDER_PERMISSIONS: Partial<Record<CloudinaryFolder, string[]>> = {
  "smecone-music/galleries": ["create_galleries", "edit_galleries"],
  "smecone-music/instruments": ["create_instruments", "edit_instruments"],
  "smecone-music/members": ["create_members", "edit_members"],
  "smecone-music/divisions": ["edit_members"],
};

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = (await request.json()) as {
      folder?: CloudinaryFolder;
      resourceType?: "image" | "raw" | "auto";
    };

    const folder = body.folder;
    if (!folder) {
      return NextResponse.json(
        { success: false, message: "Folder tujuan upload wajib diisi." },
        { status: 400 }
      );
    }

    const isMemberFolder = ALLOWED_MEMBER_FOLDERS.includes(folder);
    const adminPerms = ADMIN_FOLDER_PERMISSIONS[folder];
    const hasAdminAccess =
      user.isAdmin &&
      Boolean(
        adminPerms?.some((p) => hasPermission(user.permissions, user.role, p))
      );

    if (!isMemberFolder && !hasAdminAccess) {
      return NextResponse.json(
        {
          success: false,
          message: "Anda tidak memiliki izin upload ke folder ini.",
        },
        { status: 403 }
      );
    }

    const signed = createSignedUploadParams({
      folder,
      resourceType: body.resourceType ?? "auto",
    });

    return NextResponse.json({
      success: true,
      ...signed,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    const message =
      error instanceof Error ? error.message : "Gagal membuat signature upload.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
