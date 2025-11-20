import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized - Token missing" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];

    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!);

    return NextResponse.json({
      success: true,
      message: "Protected route accessed successfully",
      user: decoded, // ye hoga { id, email, iat, exp }
    });
  } catch (error) {
    console.error("[AUTH_ERROR]", error);
    return NextResponse.json(
      { success: false, message: "Invalid or expired token" },
      { status: 403 }
    );
  }
}
