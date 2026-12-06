import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { permissions, rolePermissions, roles, users } from "@/db/schema";
import { hasPermission, isAdminRole, isSuperAdminRole } from "./rbac";
import {
  OTP_COOKIE_NAME,
  OtpPendingPayload,
  SESSION_COOKIE_NAME,
  signOtpPendingToken,
  signSessionToken,
  verifyOtpPendingToken,
  verifySessionToken,
} from "./session-token";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  className: string | null;
  instrumentDivision: string | null;
  managementDivision: string | null;
  role: string;
  isApproved: boolean;
  emailVerifiedAt: Date | null;
  permissions: string[];
  isAdmin: boolean;
  isSuperAdmin: boolean;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  // Laravel bcrypt prefixes hashes with $2y$, bcryptjs handles $2a$/$2b$ natively
  const normalized = hashed.startsWith("$2y$")
    ? `$2b$${hashed.slice(4)}`
    : hashed;
  return bcrypt.compare(plain, normalized);
}

export async function getUserPermissions(roleSlug: string): Promise<string[]> {
  if (isSuperAdminRole(roleSlug)) {
    const allPerms = await db.select({ name: permissions.name }).from(permissions);
    return allPerms.map((p) => p.name);
  }

  const rows = await db
    .select({ name: permissions.name })
    .from(roles)
    .innerJoin(rolePermissions, eq(roles.id, rolePermissions.roleId))
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(roles.slug, roleSlug));

  return rows.map((r) => r.name);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  if (!user || !user.isApproved) {
    return null;
  }

  const userPerms = await getUserPermissions(user.role);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    className: user.className,
    instrumentDivision: user.instrumentDivision,
    managementDivision: user.managementDivision,
    role: user.role,
    isApproved: user.isApproved,
    emailVerifiedAt: user.emailVerifiedAt,
    permissions: userPerms,
    isAdmin: isAdminRole(user.role),
    isSuperAdmin: isSuperAdminRole(user.role),
  };
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Silakan login terlebih dahulu.", 401);
  }
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireAuth();
  if (!user.isAdmin) {
    throw new AuthError("Akses ditolak. Khusus pengurus/admin.", 403);
  }
  return user;
}

export async function requirePermission(permission: string): Promise<AuthUser> {
  const user = await requireAdmin();
  if (!hasPermission(user.permissions, user.role, permission)) {
    throw new AuthError(
      `Anda tidak memiliki hak akses (${permission}).`,
      403
    );
  }
  return user;
}

export async function setSessionCookie(
  user: { id: number; email: string; name: string; role: string },
  rememberMe = false
) {
  const token = await signSessionToken(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    rememberMe
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function setOtpPendingCookie(userId: number, email: string) {
  const token = await signOtpPendingToken({
    userId,
    email,
    lastSentAt: Date.now(),
  });
  const cookieStore = await cookies();
  cookieStore.set(OTP_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 30,
  });
}

export async function getOtpPendingCookie(): Promise<OtpPendingPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(OTP_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyOtpPendingToken(token);
}

export async function clearOtpPendingCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(OTP_COOKIE_NAME);
}
