import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { handleApiError, notFound, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { adminProductSchema } from "@/lib/validators/admin";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = adminProductSchema.partial().parse(body);

    await connectDB();
    const updated = await Product.findByIdAndUpdate(id, parsed, { new: true });
    if (!updated) return notFound("Product not found");

    return ok(
      { product: { ...updated.toObject(), _id: updated._id.toString() } },
      "Product updated"
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await connectDB();
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return notFound("Product not found");

    return ok({ deleted: true }, "Product deleted");
  } catch (err) {
    return handleApiError(err);
  }
}
