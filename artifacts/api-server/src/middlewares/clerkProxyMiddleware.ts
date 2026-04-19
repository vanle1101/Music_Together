import { createProxyMiddleware, type Options } from "http-proxy-middleware";
import type { RequestHandler } from "express";

export const CLERK_PROXY_PATH = "/__clerk";

const CLERK_API_BASE = "https://clerk.accounts.dev";

export function clerkProxyMiddleware(): RequestHandler {
  const opts: Options = {
    target: CLERK_API_BASE,
    changeOrigin: true,
    pathRewrite: { [`^${CLERK_PROXY_PATH}`]: "" },
    on: {
      error(err, _req, res: any) {
        console.error("[ClerkProxy] error:", err.message);
        res.status?.(502)?.json?.({ error: "Clerk proxy error" });
      },
    },
  };
  return createProxyMiddleware(opts) as unknown as RequestHandler;
}
