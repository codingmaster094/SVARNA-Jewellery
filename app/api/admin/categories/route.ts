import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { adminCategorySchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const categories = await Category.find().sort({ displayOrder: 1 }).lean();
    return ok({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminCategorySchema.parse(body);

    await connectDB();
    const slug = slugify(parsed.slug || parsed.name);
    const category = await Category.create({ ...parsed, slug });
    return created({ category }, "Category created");
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { id, ...rest } = body as { id?: string; [key: string]: unknown };
    if (!id) return badRequest("id is required");
    const parsed = adminCategorySchema.partial().parse(rest);
    await connectDB();
    const updateData = parsed.slug
      ? { ...parsed, slug: slugify(parsed.slug) }
      : parsed;
    const category = await Category.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    return ok({ category }, "Category updated");
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return badRequest("id is required");
    await connectDB();
    await Category.findByIdAndDelete(id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
