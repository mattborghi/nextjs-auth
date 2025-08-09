import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  console.log(req.nextUrl.pathname);
  console.log(req.auth?.user?.role);

  if (
    req.nextUrl.pathname.startsWith("/create-user") &&
    req.auth?.user?.role !== "ADMIN"
  ) {
    const newUrl = new URL("/denied", req.url);
    return NextResponse.rewrite(newUrl);
  }
});

// https://authjs.dev/getting-started/session-management/protecting?framework=Next.js#nextjs-middleware
export const config = {
  matcher: ["/create-user"],
};
