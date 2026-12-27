import { next, rewrite } from "@vercel/functions";
import { selectsHomepageMarkdown } from "./scripts/homepage-markdown.mjs";

export const config = { matcher: "/", runtime: "nodejs" };

export default function middleware(request) {
  if (!selectsHomepageMarkdown(request)) return next();
  // Same-deployment static asset only. No generated text, network fetch, or KV.
  return rewrite(new URL("/index.md", request.url), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "Vary": "Accept",
      "Cache-Control": "private, no-store",
      "CDN-Cache-Control": "no-store",
      "Vercel-CDN-Cache-Control": "no-store",
    },
  });
}
