import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getDB } from "@/lib/db";

const COOKIE_NAME = "pos_session";
const SESSION_DAYS = 7;
const TOKEN_REGEX = /^[a-f0-9]{64}$/;

export interface AuthUser {
  id: number;
  nama: string;
  email: string;
  role: "owner" | "staf";
  status: "aktif" | "nonaktif";
  no_hp: string | null;
  avatar_url: string | null;
}

function generateToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function shouldUseSecureCookie(): Promise<boolean> {
  const headerStore = await headers();
  const forwardedProto = headerStore.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }

  const origin = headerStore.get("origin");
  if (origin) {
    return origin.startsWith("https://");
  }

  const host = headerStore.get("host") ?? "";
  if (
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]")
  ) {
    return false;
  }

  return process.env.NODE_ENV === "production";
}

export async function createSession(userId: number): Promise<void> {
  const db = await getDB();
  const cookieStore = await cookies();
  const existingToken = cookieStore.get(COOKIE_NAME)?.value;
  const nowIso = new Date().toISOString();

  // Remove the previous browser session when switching accounts directly via login
  if (existingToken && TOKEN_REGEX.test(existingToken)) {
    const existingHash = await hashToken(existingToken);
    await db
      .prepare("DELETE FROM sesi_login WHERE token_hash = ?")
      .bind(existingHash)
      .run();
  }

  // Opportunistically purge expired sessions
  await db
    .prepare("DELETE FROM sesi_login WHERE expires_at <= ?")
    .bind(nowIso)
    .run();

  const token = generateToken();
  const tokenHash = await hashToken(token);
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  await db
    .prepare(
      `
      INSERT INTO sesi_login (
        id_sesi,
        id_user,
        token_hash,
        expires_at
      ) VALUES (?, ?, ?, ?)
    `
    )
    .bind(sessionId, userId, tokenHash, expiresAt)
    .run();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: await shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export const getCurrentUser = cache(
  async (): Promise<AuthUser | null> => {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token || !TOKEN_REGEX.test(token)) {
      return null;
    }

    const db = await getDB();
    const tokenHash = await hashToken(token);

    const user = await db
      .prepare(
        `
        SELECT
          u.id,
          u.nama,
          u.email,
          u.role,
          u.status,
          u.no_hp,
          u.avatar_url
        FROM sesi_login s
        INNER JOIN users u ON u.id = s.id_user
        WHERE s.token_hash = ?
          AND s.expires_at > ?
          AND u.status = 'aktif'
        LIMIT 1
      `
      )
      .bind(tokenHash, new Date().toISOString())
      .first<AuthUser>();

    return user ?? null;
  }
);

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (token && TOKEN_REGEX.test(token)) {
    const db = await getDB();
    const tokenHash = await hashToken(token);

    await db
      .prepare("DELETE FROM sesi_login WHERE token_hash = ?")
      .bind(tokenHash)
      .run();
  }

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: await shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}
