import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Order from "@/models/Order";
import { badRequest, handleApiError, notFound, ok } from "@/lib/api-response";
import { hashPassword, requireAdmin } from "@/lib/auth";

const updateUserSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["user", "admin"]).optional(),
  newPassword: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100)
    .optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [users, orderCounts] = await Promise.all([
      User.find()
        .select("-passwordHash -resetTokenHash -resetTokenExpires")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      Order.aggregate([
        { $group: { _id: "$user", count: { $sum: 1 } } },
      ]),
    ]);

    const orderMap = new Map<string, number>(
      orderCounts.map((o) => [String(o._id), o.count])
    );

    return ok({
      users: users.map((u) => ({
        _id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        role: u.role,
        addressesCount: u.addresses?.length || 0,
        ordersCount: orderMap.get(u._id.toString()) || 0,
        createdAt: u.createdAt,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const currentAdmin = await requireAdmin();
    const body = await request.json();
    const parsed = updateUserSchema.parse(body);

    await connectDB();
    const targetUser = await User.findById(parsed.userId);
    if (!targetUser) return notFound("User not found");

    if (parsed.role) {
      if (
        targetUser._id.toString() === currentAdmin._id.toString() &&
        parsed.role !== "admin"
      ) {
        return badRequest("You cannot remove your own admin role.");
      }
      targetUser.role = parsed.role;
    }

    if (parsed.newPassword) {
      targetUser.passwordHash = await hashPassword(parsed.newPassword);
    }

    await targetUser.save();

    return ok(
      {
        user: {
          _id: targetUser._id.toString(),
          name: targetUser.name,
          email: targetUser.email,
          role: targetUser.role,
        },
      },
      parsed.newPassword
        ? "Password updated successfully"
        : "User updated successfully"
    );
  } catch (err) {
    return handleApiError(err);
  }
}
