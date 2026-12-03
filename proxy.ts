import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "pos_session";
const TOKEN_REGEX = /^[a-f0-9]{64}$/;

export function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token || !TOKEN_REGEX.test(token)) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
