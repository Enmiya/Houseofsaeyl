export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (
      pathname === "/api/products" ||
      pathname === "/api/product-image" ||
      /^\/api\/products\/[^/]+$/.test(pathname)
    ) {
      const headers = new Headers(request.headers);
      headers.delete("Cookie");
      return env.BACKEND.fetch(new Request(request, { headers }));
    }
    if (pathname.startsWith("/api/")) return new Response(null, { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
