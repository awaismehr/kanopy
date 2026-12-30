import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, test } from "vitest";
import { config, proxy } from "@/proxy";

/** Runs the proxy as Next.js does: only on paths that its matcher covers. */
function visit(path: string, cookie?: string) {
  const url = `http://localhost:3000${path}`;
  if (!unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })) {
    return NextResponse.next();
  }
  return proxy(new NextRequest(url, { headers: cookie ? { cookie } : {} }));
}

describe("AUTH-13 without a session cookie", () => {
  test.each([
    ["/", "/"],
    ["/projects", "/projects"],
    ["/projects/harbor-bridge", "/projects/harbor-bridge"],
    ["/account", "/account"],
    ["/projects?q=water&type=government", "/projects?q=water&type=government"],
  ])("%s redirects to /login and keeps the path", (path, next) => {
    const response = visit(path);
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location")!);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("next")).toBe(next);
    expect([...location.searchParams.keys()]).toEqual(["next"]);
  });

  test.each(["/login", "/login?next=/account", "/access-denied"])(
    "%s stays public",
    (path) => {
      expect(visit(path).headers.get("location")).toBeNull();
    },
  );
});

describe("AUTH-13 with a session cookie", () => {
  test.each(["better-auth.session_token", "__Secure-better-auth.session_token"])(
    "%s passes through, and /login does not redirect",
    (name) => {
      const cookie = `${name}=anything`;
      expect(visit("/projects", cookie).headers.get("location")).toBeNull();
      expect(visit("/login", cookie).headers.get("location")).toBeNull();
    },
  );
});
