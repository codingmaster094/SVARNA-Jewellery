import { handleApiError, ok, unauthorized } from "@/lib/api-response";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validators/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorized("Not authenticated");
    }
    return ok({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = profileUpdateSchema.parse(body);

    if (parsed.name !== undefined) user.name = parsed.name;
    if (parsed.phone !== undefined) user.phone = parsed.phone;
    await user.save();

    return ok(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          addresses: user.addresses,
        },
      },
      "Profile updated"
    );
  } catch (err) {
    return handleApiError(err);
  }
}
