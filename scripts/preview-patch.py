#!/usr/bin/env python3
"""Rewrite a checkout so it builds for GitHub Pages under /pstack-academy/preview/neonbay/.

Usage: preview-patch.py <checkout-dir>
Sets Vite base + router basepath, prerenders / and /games, adds <meta robots noindex>, and
prefixes every hard-coded /art/, /og/ and /favicon.ico (including srcSet candidates).
Nothing else changes. Idempotent.
"""
import sys
from pathlib import Path

BASE = "/pstack-academy/preview/neonbay"
root = Path(sys.argv[1])


def edit(rel: str, old: str, new: str) -> None:
    p = root / rel
    s = p.read_text()
    if new in s:
        return
    if old not in s:
        sys.exit(f"preview-patch: pattern not found in {rel}:\n{old}")
    p.write_text(s.replace(old, new, 1))


edit(
    "vite.config.ts",
    "export default defineConfig({\n  tanstackStart: {",
    f'export default defineConfig({{\n  vite: {{ base: "{BASE}/" }},\n  tanstackStart: {{',
)
edit(
    "vite.config.ts",
    '    server: { entry: "server" },\n',
    '    server: { entry: "server" },\n'
    f'    router: {{ basepath: "{BASE}" }},\n'
    "    prerender: { enabled: true, crawlLinks: false, failOnError: true },\n"
    '    pages: [{ path: "/" }, { path: "/games" }],\n',
)
edit("src/router.tsx", "    context: { queryClient },\n", f'    context: {{ queryClient }},\n    basepath: "{BASE}",\n')
edit(
    "src/routes/__root.tsx",
    '      { name: "viewport", content: "width=device-width, initial-scale=1" },\n',
    '      { name: "viewport", content: "width=device-width, initial-scale=1" },\n      { name: "robots", content: "noindex" },\n',
)
edit("src/routes/__root.tsx", '<a href="/" className', f'<a href="{BASE}/" className')


def prefix(s: str) -> str:
    keep = "\0KEEP\0"
    s = s.replace(BASE + "/", keep)
    s = s.replace("/pstack-academy/", "\0SITE\0")
    for folder in ("art", "og"):
        s = s.replace(f"/{folder}/", f"{BASE}/{folder}/")
    s = s.replace("/favicon.ico", f"{BASE}/favicon.ico")
    return s.replace(keep, BASE + "/").replace("\0SITE\0", "/pstack-academy/")


for path in [*(root / "src").rglob("*"), *(root / "public").rglob("*")]:
    if path.is_file() and path.suffix.lower() in {".ts", ".tsx", ".js", ".jsx", ".css", ".html", ".json"}:
        text = path.read_text(errors="ignore")
        out = prefix(text)
        if out != text:
            path.write_text(out)
