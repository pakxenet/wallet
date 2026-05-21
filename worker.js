// Cloudflare Worker to serve static Next.js files
const ASSET_MANIFEST = {
  "/": "/index.html",
  "/about/": "/about/index.html",
  "/login/": "/login/index.html",
  "/register/": "/register/index.html",
  "/portfolio/": "/portfolio/index.html",
  "/transactions/": "/transactions/index.html",
  "/settings/": "/settings/index.html",
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    let pathname = url.pathname

    // Handle trailing slashes
    if (!pathname.endsWith("/") && !pathname.includes(".")) {
      pathname += "/"
    }

    // Map path to file
    let filePath = ASSET_MANIFEST[pathname] || pathname
    if (filePath.endsWith("/") && !ASSET_MANIFEST[filePath]) {
      filePath += "index.html"
    }

    // Try to get asset from Assets binding
    try {
      const asset = await env.ASSETS.get(filePath)
      if (asset) {
        const ext = "." + filePath.split(".").pop()
        const contentType = MIME_TYPES[ext] || "application/octet-stream"
        
        return new Response(asset, {
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=3600",
          },
        })
      }
    } catch (e) {
      // Asset not found
    }

    // Fallback to 404
    try {
      const notFound = await env.ASSETS.get("/404.html")
      if (notFound) {
        return new Response(notFound, {
          status: 404,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
          },
        })
      }
    } catch (e) {}

    return new Response("Not Found", { status: 404 })
  },
}
