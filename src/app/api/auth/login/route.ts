import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";
import { verifyAdminPassword } from "@/lib/auth-node";
import { loginSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Mot de passe requis." },
        { status: 400 }
      );
    }

    const result = verifyAdminPassword(parsed.data.password);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error ?? "Mot de passe incorrect." },
        { status: result.error ? 500 : 401 }
      );
    }

    let token: string;
    try {
      token = await createSessionToken();
    } catch {
      return NextResponse.json(
        { error: "SESSION_SECRET n'est pas configuré sur le serveur." },
        { status: 500 }
      );
    }

    const response = NextResponse.json({ ok: true }, { status: 200 });
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Erreur lors de la connexion." }, { status: 500 });
  }
}
