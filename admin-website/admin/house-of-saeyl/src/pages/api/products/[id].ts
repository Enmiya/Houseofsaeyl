import type { APIRoute } from "astro";
import { handleContentDelete, handleContentUpdate } from "emdash";
import { getDb } from "emdash/runtime";
import { CatalogueError, catalogueDb, catalogueError, json, readProductForm, requireAdmin, uploadProductImage } from "../../../lib/catalogue";

async function existingProduct(id?: string) {
  if (!id) throw new CatalogueError(404, "Product not found.");
  const db = await catalogueDb();
  const product = await db.selectFrom("ec_products").select("id")
    .where("id", "=", id).where("deleted_at", "is", null).executeTakeFirst();
  if (!product) throw new CatalogueError(404, "Product not found.");
  return product.id;
}

export const PUT: APIRoute = async ({ request, params, locals }) => {
  try {
    await requireAdmin(request);
    const id = await existingProduct(params.id);
    const { name, description, image } = await readProductForm(request, false);
    const productImage = image ? await uploadProductImage(locals, image, name) : undefined;
    const result = await handleContentUpdate(await getDb(), "products", id, {
      data: {
        product_name: name,
        product_description: description,
        ...(productImage ? { product_image: productImage } : {}),
      },
    });
    if (!result.success) {
      if (result.error.code === "NOT_FOUND") throw new CatalogueError(404, "Product not found.");
      throw new Error(`Update product failed: ${result.error.code}`);
    }
    return json({ success: true });
  } catch (error) {
    return catalogueError(error);
  }
};

export const DELETE: APIRoute = async ({ request, params }) => {
  try {
    await requireAdmin(request);
    const id = await existingProduct(params.id);
    const result = await handleContentDelete(await getDb(), "products", id);
    if (!result.success) {
      if (result.error.code === "NOT_FOUND") throw new CatalogueError(404, "Product not found.");
      throw new Error(`Delete product failed: ${result.error.code}`);
    }
    return json({ success: true });
  } catch (error) {
    return catalogueError(error);
  }
};
