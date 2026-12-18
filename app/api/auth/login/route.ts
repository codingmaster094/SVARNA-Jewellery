import { connectDB } from "@/lib/db";
import User from "@/models/User";
import {
  badRequest,
  handleApiError,
  ok,
  tooManyRequests,
  unauthorized,
} from "@/lib/api-response";
import { setAuthCookie, signToken, verifyPassword } from "@/lib/auth";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await rateLimit(`auth:login:${ip}`, 12, 60);
    if (!rl.allowed) return tooManyRequests();

    const body = await request.json();
    const parsed = loginSchema.parse(body);

    await connectDB();

    const user = await User.findOne({ email: parsed.email });
    if (!user) {
      return unauthorized("Invalid email or password");
    }

    const valid = await verifyPassword(parsed.password, user.passwordHash);
    if (!valid) {
      return unauthorized("Invalid email or password");
    }

    if (!user.role) {
      return badRequest("Invalid user account");
    }

    const token = await signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    await setAuthCookie(token);

    return ok(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
      "Logged in successfully"
    );
  } catch (err) {
    return handleApiError(err);
  }
}
