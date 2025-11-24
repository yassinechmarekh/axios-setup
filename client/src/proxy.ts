import { NextRequest, NextResponse } from "next/server";

const protectedRoutes = ["/"];
const authRoutes = ["/login", "/register"];

export default async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedRoute = protectedRoutes.includes(path);
  const isAuthRoute = authRoutes.includes(path);

  const isLoggedIn = async (): Promise<boolean> => {
    try {
      const accessToken = req.cookies.get("accessToken")?.value;

      if (!accessToken) {
        return false;
      }

      const verifyResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-token`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (verifyResponse.ok) {
        const data = await verifyResponse.json();
        return data.isAuthenticated || false;
      }

      if (verifyResponse.status === 401) {
        const refreshToken = req.cookies.get("refreshToken")?.value;

        if (!refreshToken) {
          return false;
        }

        const refreshResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {
            method: "GET",
            headers: {
              Cookie: `refreshToken=${refreshToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!refreshResponse.ok) {
          return false;
        }

        const { accessToken: newAccessToken } = await refreshResponse.json();

        const newVerifyResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-token`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${newAccessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (newVerifyResponse.ok) {
          const data = await newVerifyResponse.json();

          return data.isAuthenticated || false;
        }

        return false;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const isAuthenticated = await isLoggedIn();

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
