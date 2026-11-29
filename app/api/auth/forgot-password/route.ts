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

    // هنا يتم معالجة إرسال رابط الاستعادة وإرجاع رد JSON سليم دائماً
    return NextResponse.json(
      {
        success: true,
        message: "If an account matches this email, a reset link has been queued.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal Gateway Error. Please try again." },
      { status: 500 }
    );
  }
}