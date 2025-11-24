import { HttpStatusCode } from "axios";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken } = body;

    if (!accessToken) {
      return NextResponse.json(
        { error: "accessToken is required" },
        { status: 400 }
      );
    }

    // set le cookie
    const cookieStore = await cookies();
    cookieStore.set("accessToken", accessToken, {
      maxAge: 30 * 24 * 60 * 60,
    });

    return NextResponse.json({ ok: true }, { status: HttpStatusCode.Ok });
  } catch (error) {
    console.error("Set access token route handler error :", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: HttpStatusCode.InternalServerError }
    );
  }
}
