import { getAuth } from "@/lib/auth";

// Better Auth's endpoints ignore the allowlist, so everything else is blocked.
const OPEN_ENDPOINTS = ["/api/auth/sign-in/email", "/api/auth/sign-out"];

async function handler(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.method !== "POST" || !OPEN_ENDPOINTS.includes(pathname)) {
    return new Response("Not Found", { status: 404 });
  }
  return getAuth().handler(request);
}

export { handler as GET, handler as POST };
