import {
    DollarSign,
    Package,
    ShoppingCart,
    Users,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
} from "lucide-react";
import { db } from "@/lib/db";
import { orders, products, users, variants } from "@/lib/db/schema";
import { eq, sql, and, lte } from "drizzle-orm";
import { formatPrice } from "@/lib/utils";

async function getDashboardStats() {
    // Get total sales
    const salesResult = await db
        .select({ total: sql<string>`COALESCE(SUM(total_amount), 0)` })
        .from(orders)
        .where(eq(orders.status, "delivered"));
    const totalSales = parseFloat(salesResult[0]?.total || "0");

    // Get total orders count
    const ordersResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(orders);
    const totalOrders = Number(ordersResult[0]?.count || 0);

    // Get pending orders
    const pendingResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(eq(orders.status, "pending"));
    const pendingOrders = Number(pendingResult[0]?.count || 0);

    // Get total customers
    const customersResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(eq(users.role, "customer"));
    const totalCustomers = Number(customersResult[0]?.count || 0);

    // Get low stock products (stock <= 5)
    const lowStockResult = await db
        .select({ count: sql<number>`count(DISTINCT product_id)` })
        .from(variants)
        .where(and(lte(variants.stockCount, 5)));
    const lowStockProducts = Number(lowStockResult[0]?.count || 0);

    // Get recent orders
    const recentOrders = await db.query.orders.findMany({
        with: {
            user: { columns: { name: true, email: true } },
            items: true,
        },
        orderBy: (orders, { desc }) => [desc(orders.createdAt)],
        limit: 5,
    });

    return {
        totalSales,
        totalOrders,
        pendingOrders,
        totalCustomers,
        lowStockProducts,
        recentOrders,
    };
}

export default async function AdminDashboard() {
    const stats = await getDashboardStats();

    return (
        <div className="p-6 lg:p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-1">
                    Welcome back! Here's an overview of your store.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Sales */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Sales</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">
                                {formatPrice(stats.totalSales)}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 mt-4 text-sm">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-green-500 font-medium">+12.5%</span>
                        <span className="text-gray-500">from last month</span>
                    </div>
                </div>

                {/* Total Orders */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Orders</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">
                                {stats.totalOrders}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <ShoppingCart className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 mt-4 text-sm">
                        <span className="text-amber-500 font-medium">
                            {stats.pendingOrders} pending
                        </span>
                        <span className="text-gray-500">orders to process</span>
                    </div>
                </div>

                {/* Total Customers */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Customers</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">
                                {stats.totalCustomers}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                            <Users className="w-6 h-6 text-purple-600" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 mt-4 text-sm">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-green-500 font-medium">+8.2%</span>
                        <span className="text-gray-500">new this month</span>
                    </div>
                </div>

                {/* Low Stock Alert */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Low Stock</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">
                                {stats.lowStockProducts}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <AlertTriangle className="w-6 h-6 text-red-600" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 mt-4 text-sm">
                        <span className="text-red-500 font-medium">Attention needed</span>
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm">
                <div className="p-6 border-b">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Recent Orders</h2>
                        <a
                            href="/admin/orders"
                            className="text-sm text-blue-600 hover:text-blue-700"
                        >
                            View all →
                        </a>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Order
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Customer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {stats.recentOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                        No orders yet
                                    </td>
                                </tr>
                            ) : (
                                stats.recentOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-medium text-gray-900">
                                                #{order.orderNumber}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-gray-900">
                                                {order.user?.name || order.shippingAddress?.fullName || "Guest"}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {order.user?.email || order.guestEmail}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${order.status === "delivered"
                                                        ? "bg-green-100 text-green-800"
                                                        : order.status === "pending"
                                                            ? "bg-yellow-100 text-yellow-800"
                                                            : order.status === "cancelled"
                                                                ? "bg-red-100 text-red-800"
                                                                : "bg-blue-100 text-blue-800"
                                                    }`}
                                            >
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap font-medium">
                                            {formatPrice(order.totalAmount)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
