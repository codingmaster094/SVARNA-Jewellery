import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { handleApiError, ok, tooManyRequests } from "@/lib/api-response";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await rateLimit(`auth:forgot:${ip}`, 5, 60);
    if (!rl.allowed) return tooManyRequests();

    const body = await request.json();
    const parsed = forgotPasswordSchema.parse(body);

    await connectDB();
    const user = await User.findOne({ email: parsed.email });

    // Always return success message to prevent email enumeration
    let devResetLink: string | undefined;

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      user.resetTokenHash = tokenHash;
      user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      if (process.env.NODE_ENV !== "production") {
        const siteUrl =
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
        devResetLink = `${siteUrl}/reset-password?token=${rawToken}`;
      }
    }

    return ok(
      {
        sent: true,
        ...(devResetLink ? { devResetLink } : {}),
      },
      "If an account exists with this email, a password reset link has been sent."
    );
  } catch (err) {
    return handleApiError(err);
  }
}
