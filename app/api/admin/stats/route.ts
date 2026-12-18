import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [
      totalProducts,
      totalOrders,
      totalUsers,
      revenueAgg,
      statusAgg,
      recentOrders,
      lowStock,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: "Cancelled" } } },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(8).lean(),
      Product.find({ stock: { $lte: 5 }, isActive: true })
        .select("name slug stock price categorySlug")
        .limit(8)
        .lean(),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;
    const validOrderCount = revenueAgg[0]?.count || 0;
    const avgOrderValue =
      validOrderCount > 0 ? Math.round(totalRevenue / validOrderCount) : 0;

    const statusBreakdown: Record<string, number> = {};
    for (const s of statusAgg) {
      statusBreakdown[String(s._id)] = s.count;
    }

    return ok({
      stats: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalUsers,
        avgOrderValue,
        statusBreakdown,
      },
      recentOrders: recentOrders.map((o) => ({
        ...o,
        _id: o._id.toString(),
      })),
      lowStock: lowStock.map((p) => ({
        ...p,
        _id: p._id.toString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
