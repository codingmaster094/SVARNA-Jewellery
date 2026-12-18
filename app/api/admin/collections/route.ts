import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Collection from "@/models/Collection";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { adminCollectionSchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const collections = await Collection.find().sort({ displayOrder: 1 }).lean();
    return ok({ collections });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminCollectionSchema.parse(body);

    await connectDB();
    const slug = slugify(parsed.slug || parsed.name);
    const collection = await Collection.create({ ...parsed, slug });
    return created({ collection }, "Collection created");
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
    const parsed = adminCollectionSchema.partial().parse(rest);
    await connectDB();
    const updateData = parsed.slug
      ? { ...parsed, slug: slugify(parsed.slug) }
      : parsed;
    const collection = await Collection.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    return ok({ collection }, "Collection updated");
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
    await Collection.findByIdAndDelete(id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
