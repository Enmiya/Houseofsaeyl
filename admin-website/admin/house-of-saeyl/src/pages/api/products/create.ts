import type { APIRoute } from "astro";
import { handleContentCreate } from "emdash";
import { getDb } from "emdash/runtime";
import { CatalogueError, catalogueError, json, readProductForm, requireAdmin, uploadProductImage } from "../../../lib/catalogue";

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    await requireAdmin(request);
    const { name, description, image } = await readProductForm(request, true);
    if (!image) throw new CatalogueError(400, "Choose a product image.");
    const productImage = await uploadProductImage(locals, image, name);
    const result = await handleContentCreate(await getDb(), "products", {
      status: "published",
      publishedAt: new Date().toISOString(),
      data: {
        product_name: name,
        product_description: description,
        product_image: productImage,
      },
    });
    if (!result.success) throw new Error(`Create product failed: ${result.error.code}`);
    return json({ success: true, id: result.data.item.id }, 201);
  } catch (error) {
    return catalogueError(error);
  }
};
