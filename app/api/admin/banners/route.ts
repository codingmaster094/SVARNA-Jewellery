import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Banner from "@/models/Banner";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { adminBannerSchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const banners = await Banner.find().sort({ displayOrder: 1 }).lean();
    return ok({ banners });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminBannerSchema.parse(body);
    await connectDB();
    const banner = await Banner.create(parsed);
    return created({ banner }, "Banner created");
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { id, applyIntervalToAll, slideIntervalSeconds, ...rest } = body as {
      id?: string;
      applyIntervalToAll?: boolean;
      slideIntervalSeconds?: number;
      [key: string]: unknown;
    };
    await connectDB();

    if (applyIntervalToAll && slideIntervalSeconds !== undefined) {
      const secs = Math.min(60, Math.max(2, Math.round(Number(slideIntervalSeconds) || 6)));
      await Banner.updateMany({}, { $set: { slideIntervalSeconds: secs } });
      const banners = await Banner.find().sort({ displayOrder: 1 }).lean();
      return ok({ banners, slideIntervalSeconds: secs }, "Hero auto-slide interval updated");
    }

    if (!id) return badRequest("id is required");
    const parsed = adminBannerSchema.partial().parse({
      ...rest,
      ...(slideIntervalSeconds !== undefined ? { slideIntervalSeconds } : {}),
    });
    const banner = await Banner.findByIdAndUpdate(id, parsed, { new: true });
    return ok({ banner }, "Banner updated");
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
    await Banner.findByIdAndDelete(id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
