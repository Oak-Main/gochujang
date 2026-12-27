import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import test from "node:test";
import middleware from "../middleware.js";
import { selectsHomepageMarkdown } from "./homepage-markdown.mjs";

const html = await readFile(new URL("../dist/index.html", import.meta.url));
const md = await readFile(new URL("../dist/index.md", import.meta.url));
const source = await readFile(new URL("../public/index.md", import.meta.url));

test("same-build Markdown exactly matches committed public mirror", () => {
  assert.deepEqual(md, source);
  assert.match(html.toString(), /<link[^>]*rel="canonical"[^>]*href="https:\/\/gochujang\.net\/"/i);
  assert.doesNotMatch(html.toString(), /<meta[^>]*name="robots"[^>]*content="noindex/i);
});

const cases = [
  ["/", "text/markdown", "GET", {}, true],
  ["/", "text/markdown", "HEAD", {}, true],
  ["/", "text/html;q=0.2,text/markdown;q=0.8", "GET", {}, true],
  ["/", "text/markdown,*/*", "GET", {}, true],
  ["/", "text/html,text/markdown;q=0", "GET", {}, false],
  ["/", "text/html,text/markdown", "GET", {}, false],
  ["/", "text/markdown;q=bad", "GET", {}, false],
  ["/", "text/markdown;q=0,text/markdown;q=1", "GET", {}, false],
  ["/", "*/*", "GET", {}, false],
  ["/", "text/markdown", "POST", {}, false],
  ["/?saved=1", "text/markdown", "GET", {}, false],
  ["/?q=x", "text/markdown", "GET", {}, false],
  ["/?anything=1", "text/markdown", "GET", {}, false],
  ["/", "text/markdown", "GET", {cookie:"synthetic=x"}, false],
  ["/", "text/markdown", "GET", {authorization:"Bearer synthetic"}, false],
  ["/", "text/markdown", "GET", {range:"bytes=0-1"}, false],
  ["/saved/", "text/markdown", "GET", {}, false],
  ["/index.md", "text/markdown", "GET", {}, false],
];
for (const [path, accept, method, headers, expected] of cases) test(
  method + " " + path + " " + accept + " " + Object.keys(headers).join(","),
  () => {
    const req = new Request(new URL(path,"https://gochujang.net"), {method,headers:{accept,...headers}});
    assert.equal(selectsHomepageMarkdown(req), expected);
    const res = middleware(req);
    const dest = res.headers.get("x-middleware-rewrite");
    if (expected) {
      assert.equal(dest, "https://gochujang.net/index.md");
      assert.match(res.headers.get("content-type") ?? "", /^text\/markdown/);
      assert.equal(res.headers.get("x-robots-tag"), "noindex");
      assert.equal(res.headers.get("vary"), "Accept");
      assert.match(res.headers.get("cache-control") ?? "", /no-store/);
    } else {
      assert.equal(dest,null);
      assert.equal(res.headers.get("x-robots-tag"),null);
    }
  }
);

test("loopback HTTP contract: variant ordering, direct and HEAD body, HTML canonical, noindex", async () => {
  // Local host emulates only the documented rewrite-to-static-asset contract.
  // This is not a substitute for actual Vercel CDN/preview testing.
  const server = createServer((req,res) => {
    const url = new URL(req.url,"http://127.0.0.1");
    const selected = url.pathname === "/" && selectsHomepageMarkdown(new Request(url,{method:req.method,headers:req.headers}));
    const direct = url.pathname === "/index.md";
    const isMd = selected || direct;
    const headers = isMd ? {"Content-Type":"text/markdown; charset=utf-8","X-Robots-Tag":"noindex","Vary":"Accept","Cache-Control":"private, no-store"} : {"Content-Type":"text/html; charset=utf-8","Vary":"Accept"};
    res.writeHead(200,headers);
    res.end(req.method === "HEAD" ? undefined : isMd ? md : html);
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  try {
    const url = "http://127.0.0.1:" + server.address().port;
    for (const accept of ["text/html","text/markdown","text/html","text/markdown","text/html,text/markdown;q=0"]) {
      const r=await fetch(url+"/",{headers:{accept}});
      const expected=accept==="text/markdown";
      assert.equal(r.status,200);
      assert.deepEqual(Buffer.from(await r.arrayBuffer()),expected?md:html);
      assert.equal(r.headers.get("x-robots-tag"),expected?"noindex":null);
      assert.equal(r.headers.get("vary"),"Accept");
    }
    const direct=await fetch(url+"/index.md");
    assert.deepEqual(Buffer.from(await direct.arrayBuffer()),md);
    const head=await fetch(url+"/",{method:"HEAD",headers:{accept:"text/markdown"}});
    assert.equal(head.headers.get("x-robots-tag"),"noindex");
    assert.equal((await head.arrayBuffer()).byteLength,0);
  } finally { await new Promise(resolve=>server.close(resolve)); }
});
