import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Offer from "@/models/Offer";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { adminOfferSchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const offers = await Offer.find().sort({ createdAt: -1 }).lean();
    return ok({ offers });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminOfferSchema.parse(body);

    await connectDB();
    const offer = await Offer.create({
      ...parsed,
      startDate: new Date(parsed.startDate),
      endDate: new Date(parsed.endDate),
    });
    return created({ offer }, "Offer created");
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
    const parsed = adminOfferSchema.partial().parse(rest);
    await connectDB();
    const updateData: Record<string, unknown> = { ...parsed };
    if (parsed.startDate) updateData.startDate = new Date(parsed.startDate);
    if (parsed.endDate) updateData.endDate = new Date(parsed.endDate);
    const offer = await Offer.findByIdAndUpdate(id, updateData, { new: true });
    return ok({ offer }, "Offer updated");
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
    await Offer.findByIdAndDelete(id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
