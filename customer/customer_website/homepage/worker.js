export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/products" || pathname === "/api/product-image") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      // The public storefront has no reason to forward browser credentials.
      const headers = new Headers(request.headers);
      headers.delete("Cookie");
      headers.delete("Authorization");
      return env.BACKEND.fetch(new Request(request, { headers }));
    }
    if (pathname.startsWith("/api/")) return new Response(null, { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
