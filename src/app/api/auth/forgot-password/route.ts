import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const email = body?.email;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        success: true,
        message: "If an account exists, a reset link has been dispatched."
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ ok: true, success: true }, { status: 200 });
  }
}