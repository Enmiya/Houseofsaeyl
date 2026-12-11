import { env } from "cloudflare:workers";
import { getDb } from "emdash/runtime";
import { handleMediaCreate, type Database } from "emdash";
import type { Kysely } from "kysely";

const config = env as {
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  ADMIN_EMAIL?: string;
};

type Product = {
  id: string;
  slug: string | null;
  status: string;
  product_name: string;
  product_image: string | null;
  product_description: string | null;
  published_at: string | null;
  deleted_at: string | null;
};

export async function catalogueDb() {
  // EmDash's core database types cannot know about site-specific collections.
  return (await getDb()) as unknown as Kysely<Database & { ec_products: Product }>;
}

export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

export class CatalogueError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function catalogueError(error: unknown) {
  if (error instanceof CatalogueError) {
    return json({ success: false, message: error.message }, error.status);
  }
  console.error("Catalogue request failed", error);
  return json({ success: false, message: "The product service is unavailable." }, 503);
}

export async function requireAdmin(request: Request) {
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    throw new CatalogueError(401, "Sign in to manage products.");
  }

  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, ADMIN_EMAIL } = config;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !ADMIN_EMAIL) {
    throw new Error("Missing catalogue admin credentials");
  }

  const response = await fetch(new URL("/auth/v1/user", SUPABASE_URL), {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: authorization },
    redirect: "manual",
  });
  if (response.status === 401 || response.status === 403) {
    throw new CatalogueError(401, "Your session has expired. Sign in again.");
  }
  if (!response.ok) throw new Error(`Supabase verification failed: ${response.status}`);
  const user: { email?: string; email_confirmed_at?: string } = await response.json();
  if (!user.email_confirmed_at || user.email?.toLowerCase() !== ADMIN_EMAIL.trim().toLowerCase()) {
    throw new CatalogueError(403, "This account cannot manage products.");
  }
}

const maxImageBytes = 5 * 1024 * 1024;
const imageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function isProductImage(contentType: string) {
  return Object.hasOwn(imageTypes, contentType);
}

export async function readProductForm(request: Request, requireImage: boolean) {
  if (Number(request.headers.get("Content-Length")) > maxImageBytes + 64 * 1024) {
    throw new CatalogueError(413, "Choose an image under 5 MB.");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new CatalogueError(400, "Submit the product form with a valid image.");
  }

  const name = String(form.get("product_name") || "").trim();
  const description = String(form.get("product_description") || "").trim();
  const upload = form.get("product_image");
  const image = upload instanceof File && upload.size > 0 ? upload : undefined;

  if (!name || name.length > 200 || description.length > 5000) {
    throw new CatalogueError(400, "Enter a product name up to 200 characters and a description up to 5,000 characters.");
  }
  if (!image && requireImage) throw new CatalogueError(400, "Choose a product image.");
  if (image && image.size > maxImageBytes) throw new CatalogueError(413, "Choose an image under 5 MB.");
  if (image && !isProductImage(image.type)) {
    throw new CatalogueError(415, "Choose a JPEG, PNG, WebP, or GIF image.");
  }

  return { name, description, image };
}

function matchesImage(bytes: Uint8Array, type: string) {
  const ascii = (start: number, end: number) =>
    String.fromCharCode(...bytes.subarray(start, end));

  switch (type) {
    case "image/jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png":
      return [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value);
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "image/gif":
      return ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a";
    default:
      return false;
  }
}

export async function uploadProductImage(locals: App.Locals, image: File, alt: string) {
  const storage = locals.emdash?.storage;
  if (!storage) throw new Error("EmDash media storage is unavailable");
  const bytes = new Uint8Array(await image.arrayBuffer());
  if (!matchesImage(bytes, image.type)) {
    throw new CatalogueError(415, "The uploaded file does not match its image type.");
  }

  const db = await getDb();
  const key = `products/${crypto.randomUUID()}.${imageTypes[image.type]}`;
  await storage.upload({ key, body: bytes, contentType: image.type });
  try {
    const result = await handleMediaCreate(db, {
      filename: image.name,
      mimeType: image.type,
      size: image.size,
      alt,
      storageKey: key,
    });
    if (!result.success) throw new Error(`Media could not be registered: ${result.error.code}`);
    return {
      id: result.data.item.id,
      src: `/_emdash/api/media/file/${key}`,
      alt,
      mimeType: image.type,
      meta: { storageKey: key },
    };
  } catch (error) {
    try {
      await storage.delete(key);
    } catch (cleanupError) {
      console.error("Unable to clean up failed media upload", cleanupError);
    }
    throw error;
  }
}
