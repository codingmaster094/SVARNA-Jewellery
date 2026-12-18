import { NextRequest } from "next/server";
import { handleApiError, notFound, ok } from "@/lib/api-response";
import { getProductBySlug } from "@/services/product-service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const data = await getProductBySlug(slug);
    if (!data) {
      return notFound("Product not found");
    }
    return ok(data);
  } catch (err) {
    return handleApiError(err);
  }
}
