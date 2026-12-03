import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/auth/session";

interface UserRow {
  id: number;
  nama: string;
  email: string;
  password: string;
  role: "owner" | "staf";
  status: "aktif" | "nonaktif";
  no_hp: string | null;
  avatar_url: string | null;
}

export async function POST(request: NextRequest) {
  try {
    let body: Record<string, unknown>;

    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Format request tidak valid." },
        { status: 400 }
      );
    }

    const email =
      typeof body?.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body?.password === "string" ? body.password : "";

    if (
      !email ||
      !password ||
      email.length > 254 ||
      password.length > 1024
    ) {
      return NextResponse.json(
        { success: false, message: "Email atau password salah." },
        { status: 400 }
      );
    }

    const db = await getDB();

    const user = await db
      .prepare(
        `
        SELECT
          id,
          nama,
          email,
          password,
          role,
          status,
          no_hp,
          avatar_url
        FROM users
        WHERE LOWER(email) = ?
        LIMIT 1
      `
      )
      .bind(email)
      .first<UserRow>();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Email atau password salah." },
        { status: 401 }
      );
    }

    const validPassword = await verifyPassword(password, user.password);

    if (!validPassword) {
      return NextResponse.json(
        { success: false, message: "Email atau password salah." },
        { status: 401 }
      );
    }

    if (user.status !== "aktif") {
      return NextResponse.json(
        {
          success: false,
          message: "Akun Anda tidak aktif. Silakan hubungi owner.",
        },
        { status: 403 }
      );
    }

    await createSession(user.id);

    await db
      .prepare(
        `
        UPDATE users
        SET last_login_at = datetime('now'),
            updated_at = datetime('now')
        WHERE id = ?
      `
      )
      .bind(user.id)
      .run();

    return NextResponse.json({
      success: true,
      message: "Login berhasil.",
      redirect:
        user.role === "owner" ? "/dashboard/owner" : "/dashboard/staf",
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        no_hp: user.no_hp,
        avatar_url: user.avatar_url,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
