import {
  badRequest,
  handleApiError,
  ok,
  tooManyRequests,
} from "@/lib/api-response";
import { getCurrentUser } from "@/lib/auth";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { validateCouponSchema } from "@/lib/validators/cart";
import { validateCouponForUser } from "@/services/pricing-service";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await rateLimit(`coupon:${ip}`, 15, 60);
    if (!rl.allowed) return tooManyRequests();

    const body = await request.json();
    const parsed = validateCouponSchema.parse(body);
    const user = await getCurrentUser();

    const result = await validateCouponForUser(
      parsed.code,
      parsed.subtotal ?? 0,
      user?._id?.toString()
    );

    if (!result.valid) {
      return badRequest(result.error);
    }

    return ok({
      code: result.code,
      discount: result.discount,
      message: `Coupon ${result.code} applied!`,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
