import { createServer } from "node:http";
import { readFile, access, readdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
// Prefer standard Playwright installs. Older local Windows review engines may
// live in the ignored .browsers directory; neither layout is required in Git.
export async function browserLaunchOptions(type, name) {
  const options = { headless: true, args: name === "chromium" ? ["--enable-unsafe-swiftshader"] : undefined };
  try { await access(type.executablePath()); return options; } catch {}
  if (process.platform === "win32" && name !== "chromium") {
    const installed = await readdir(resolve(root, ".browsers")).catch(e => {
      if (e.code === "ENOENT") return [];
      throw e;
    });
    const folder = installed.find(x => x.startsWith(`${name}-`));
    if (folder) options.executablePath = resolve(root, ".browsers", folder, name === "firefox" ? "firefox/firefox.exe" : "Playwright.exe");
  }
  return options;
}
export async function startServer(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      const filename = resolve(
        root,
        `.${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`,
      );
      if (!filename.startsWith(root.endsWith(sep) ? root : root + sep)) {
        res.writeHead(403).end();
        return;
      }
      const body = await readFile(filename);
      res.setHeader(
        "Content-Type",
        {
          ".html": "text/html; charset=utf-8",
          ".js": "application/javascript",
          ".css": "text/css",
          ".svg": "image/svg+xml",
          ".webp": "image/webp",
          ".woff2": "font/woff2",
        }[extname(filename)] || "application/octet-stream",
      );
      res.end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  });
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

// Pin CDN dependencies to the installed lockfile for deterministic, offline checks.
export async function offlineAssets(context) {
  await context.route("https://**/*", async (route) => {
    const u = new URL(route.request().url());
    let path;
    if (u.hostname === "cdn.jsdelivr.net")
      path = u.pathname
        .replace("/npm/reveal.js@5.1.0/", "reveal.js/")
        .replace("/npm/three@0.160.0/", "three/");
    else if (u.hostname === "fonts.googleapis.com") {
      const css = (
        await Promise.all(
          [400, 500, 700, 800].map((w) =>
            readFile(
              new URL(
                `../node_modules/@fontsource/noto-sans/latin-${w}.css`,
                import.meta.url,
              ),
              "utf8",
            ),
          ),
        )
      )
        .join("\n")
        .replaceAll("./files/", "https://fonts.gstatic.com/");
      return route.fulfill({ contentType: "text/css", body: css });
    } else if (u.hostname === "fonts.gstatic.com")
      path = `@fontsource/noto-sans/files${u.pathname}`;
    if (!path || path.includes("..")) return route.abort();
    const body = await readFile(
      new URL(`../node_modules/${path}`, import.meta.url),
    );
    return route.fulfill({
      body,
      contentType: path.endsWith(".css")
        ? "text/css"
        : path.endsWith(".js")
          ? "application/javascript"
          : "font/woff2",
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
}
