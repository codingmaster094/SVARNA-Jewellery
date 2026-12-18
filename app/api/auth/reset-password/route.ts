import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import {
  badRequest,
  handleApiError,
  ok,
  tooManyRequests,
} from "@/lib/api-response";
import { hashPassword } from "@/lib/auth";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { resetPasswordSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await rateLimit(`auth:reset:${ip}`, 8, 60);
    if (!rl.allowed) return tooManyRequests();

    const body = await request.json();
    const parsed = resetPasswordSchema.parse(body);

    const tokenHash = crypto
      .createHash("sha256")
      .update(parsed.token)
      .digest("hex");

    await connectDB();

    const user = await User.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpires: { $gt: new Date() },
    });

    if (!user) {
      return badRequest("Reset link is invalid or has expired.");
    }

    user.passwordHash = await hashPassword(parsed.password);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    return ok({ reset: true }, "Password updated successfully. Please sign in.");
  } catch (err) {
    return handleApiError(err);
  }
}
