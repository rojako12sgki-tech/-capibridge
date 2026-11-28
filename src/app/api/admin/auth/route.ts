import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, secretKey } = await request.json();

    const expectedEmail = process.env.ADMIN_EMAIL || "capibridgeowner@gmail.com";
    const expectedSecret = process.env.ADMIN_SECRET_KEY || "CapiBridge_Founder_2026_SecureKey!";

    if (
      email?.toLowerCase().trim() === expectedEmail.toLowerCase().trim() &&
      secretKey === expectedSecret
    ) {
      const response = NextResponse.json({ success: true, message: "Super Admin authenticated" });
      
      // Cookie expires in 7 days
      response.cookies.set({
        name: "capibridge_admin_token",
        value: "super_admin_verified_" + Date.now(),
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    return NextResponse.json({ success: false, message: "Invalid Admin Credentials" }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.delete("capibridge_admin_token");
  return response;
}