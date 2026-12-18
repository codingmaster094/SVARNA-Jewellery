import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Coupon from "@/models/Coupon";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { adminCouponSchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return ok({ coupons });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminCouponSchema.parse(body);

    await connectDB();
    const coupon = await Coupon.create({
      ...parsed,
      expiresAt: new Date(parsed.expiresAt),
    });
    return created({ coupon }, "Coupon created");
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
    const parsed = adminCouponSchema.partial().parse(rest);
    await connectDB();
    const updateData = parsed.expiresAt
      ? { ...parsed, expiresAt: new Date(parsed.expiresAt) }
      : parsed;
    const coupon = await Coupon.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    return ok({ coupon }, "Coupon updated");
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
    await Coupon.findByIdAndDelete(id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
