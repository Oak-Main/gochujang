// Select Markdown only on an explicit, acceptable, preferred media range.
// Reject ambiguous or malformed quality values; HTML remains the safe default.
export function prefersMarkdown(accept) {
  if (!accept || /["\r\n]/.test(accept)) return false;
  const qualities = new Map();
  for (const item of accept.split(",")) {
    const [rawType, ...params] = item.trim().split(";");
    const type = rawType.trim().toLowerCase();
    if (!["text/markdown", "text/html", "application/xhtml+xml", "text/*", "application/*", "*/*"].includes(type)) continue;
    let q = 1;
    let seenQ = false;
    for (const param of params) {
      const [name, value, ...extra] = param.trim().split("=");
      if (name.trim().toLowerCase() !== "q") continue;
      if (seenQ || extra.length || !/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(value?.trim() ?? "")) return false;
      seenQ = true;
      q = Number(value.trim());
    }
    if (qualities.has(type) && qualities.get(type) !== q) return false;
    qualities.set(type, q);
  }
  const md = qualities.get("text/markdown") ?? 0;
  if (md <= 0) return false;
  const html = qualities.get("text/html") ?? qualities.get("text/*") ?? qualities.get("*/*") ?? 0;
  const xhtml = qualities.get("application/xhtml+xml") ?? qualities.get("application/*") ?? qualities.get("*/*") ?? 0;
  // An explicit HTML preference wins ties; an implicit wildcard does not.
  const exactHtml = Math.max(qualities.get("text/html") ?? 0, qualities.get("application/xhtml+xml") ?? 0);
  return md >= Math.max(html, xhtml) && md > exactHtml;
}

// Only the canonical, anonymous, query-free public homepage can negotiate.
export function selectsHomepageMarkdown(request) {
  const url = new URL(request.url);
  return url.pathname === "/" && url.search === "" &&
    (request.method === "GET" || request.method === "HEAD") &&
    !request.headers.has("cookie") &&
    !request.headers.has("authorization") &&
    !request.headers.has("range") &&
    prefersMarkdown(request.headers.get("accept") ?? "");
}
