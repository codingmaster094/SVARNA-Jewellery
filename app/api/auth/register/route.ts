import { connectDB } from "@/lib/db";
import User from "@/models/User";
import {
  badRequest,
  created,
  handleApiError,
  tooManyRequests,
} from "@/lib/api-response";
import { hashPassword, setAuthCookie, signToken } from "@/lib/auth";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await rateLimit(`auth:register:${ip}`, 10, 60);
    if (!rl.allowed) return tooManyRequests();

    const body = await request.json();
    const parsed = registerSchema.parse(body);

    await connectDB();

    const existing = await User.findOne({ email: parsed.email });
    if (existing) {
      return badRequest("An account with this email already exists.");
    }

    const passwordHash = await hashPassword(parsed.password);
    const user = await User.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      phone: parsed.phone || "",
      role: "user",
    });

    const token = await signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });

    await setAuthCookie(token);

    return created(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
      "Account created successfully"
    );
  } catch (err) {
    return handleApiError(err);
  }
}
