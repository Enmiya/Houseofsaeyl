import type { APIRoute } from "astro";
import { getDb } from "emdash/runtime";
import { isProductImage } from "../../lib/catalogue";

export const GET: APIRoute = async ({ url, locals }) => {
  const key = url.searchParams.get("key");
  const id = url.searchParams.get("id");
  const lookup = key && /^(?:[\w-]+\/)*[\w.-]+$/.test(key) && key !== "." && key !== ".."
    ? { field: "storage_key" as const, value: key }
    : id && /^[0-9A-HJKMNP-TV-Z]{26}$/i.test(id)
      ? { field: "id" as const, value: id }
      : null;
  if (!lookup) {
    return new Response(null, { status: 404 });
  }

  try {
    const db = await getDb();
    const media = await db.selectFrom("media").select(["mime_type", "storage_key"])
      .where(lookup.field, "=", lookup.value).where("status", "=", "ready").executeTakeFirst();
    if (!media || !isProductImage(media.mime_type) || !locals.emdash?.storage) {
      return new Response(null, { status: 404 });
    }
    const storageKey = media.storage_key;
    if (/^(?:backups|transfers)\//i.test(storageKey)) {
      return new Response(null, { status: 404 });
    }
    const file = await locals.emdash.storage.download(storageKey);
    return new Response(file.body, {
      headers: {
        "Content-Type": media.mime_type,
        "Content-Length": String(file.size),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Product image could not be read", error);
    return new Response(null, { status: 404 });
  }
};
