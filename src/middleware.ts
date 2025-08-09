export { auth as middleware } from "@/auth";

// https://authjs.dev/getting-started/session-management/protecting?framework=Next.js#nextjs-middleware
export const config = {
  matcher: ["/create-user"],
};
