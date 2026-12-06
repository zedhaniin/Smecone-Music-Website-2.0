import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "smecone_session";
export const OTP_COOKIE_NAME = "smecone_otp_pending";

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
  role: string;
}

export interface OtpPendingPayload {
  userId: number;
  email: string;
  lastSentAt: number;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "dev-fallback-secret-change-in-production-32chars";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: SessionPayload,
  rememberMe = false
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(rememberMe ? "30d" : "7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "number" &&
      typeof payload.email === "string" &&
      typeof payload.role === "string" &&
      typeof payload.name === "string"
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function signOtpPendingToken(
  payload: OtpPendingPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(getSecretKey());
}

export async function verifyOtpPendingToken(
  token: string
): Promise<OtpPendingPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "number" &&
      typeof payload.email === "string" &&
      typeof payload.lastSentAt === "number"
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        lastSentAt: payload.lastSentAt,
      };
    }
    return null;
  } catch {
    return null;
  }
}
