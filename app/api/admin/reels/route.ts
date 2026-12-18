import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Reel from "@/models/Reel";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { adminReelSchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const reels = await Reel.find().sort({ displayOrder: 1 }).lean();
    return ok({ reels });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminReelSchema.parse(body);
    await connectDB();
    const reel = await Reel.create(parsed);
    return created({ reel }, "Reel created");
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
    const parsed = adminReelSchema.partial().parse(rest);
    await connectDB();
    const reel = await Reel.findByIdAndUpdate(id, parsed, { new: true });
    return ok({ reel }, "Reel updated");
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
    await Reel.findByIdAndDelete(id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
