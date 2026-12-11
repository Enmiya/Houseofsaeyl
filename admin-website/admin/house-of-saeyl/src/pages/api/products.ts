import type { APIRoute } from "astro";
import { catalogueDb, catalogueError, json } from "../../lib/catalogue";

export const GET: APIRoute = async () => {
  try {
    const db = await catalogueDb();
    const products = await db
      .selectFrom("ec_products")
      .select(["id", "slug", "status", "product_name", "product_image", "product_description", "published_at"])
      .where("status", "=", "published")
      .where("deleted_at", "is", null)
      .orderBy("published_at", "desc")
      .orderBy("id", "desc")
      .execute();

    return json({ success: true, count: products.length, products });
  } catch (error) {
    return catalogueError(error);
  }
};
