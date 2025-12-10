import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { updateOrderStatusSchema } from "@/lib/validations";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// ============================================
// GET SINGLE ORDER
// ============================================

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        // Try to find by ID first, then by order number
        let order = await db.query.orders.findFirst({
            where: eq(orders.id, id),
            with: {
                user: {
                    columns: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
                items: {
                    with: {
                        product: {
                            columns: {
                                id: true,
                                name: true,
                                slug: true,
                                images: true,
                            },
                        },
                        variant: true,
                    },
                },
            },
        });

        // If not found by ID, try order number
        if (!order) {
            order = await db.query.orders.findFirst({
                where: eq(orders.orderNumber, id),
                with: {
                    user: {
                        columns: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                        },
                    },
                    items: {
                        with: {
                            product: {
                                columns: {
                                    id: true,
                                    name: true,
                                    slug: true,
                                    images: true,
                                },
                            },
                            variant: true,
                        },
                    },
                },
            });
        }

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        // TODO: Add authorization check
        // - Admin can view any order
        // - User can only view their own orders
        // - Guest can view order with matching email

        return NextResponse.json({ order });
    } catch (error) {
        console.error("Error fetching order:", error);
        return NextResponse.json(
            { error: "Failed to fetch order" },
            { status: 500 }
        );
    }
}

// ============================================
// UPDATE ORDER STATUS (Admin Only)
// ============================================

export async function PATCH(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();

        // TODO: Add admin authentication check here
        // const session = await auth();
        // if (!session?.user || session.user.role !== "admin") {
        //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        // }

        // Validate input
        const validatedData = updateOrderStatusSchema.safeParse(body);
        if (!validatedData.success) {
            return NextResponse.json(
                { error: "Invalid input", details: validatedData.error.flatten() },
                { status: 400 }
            );
        }

        // Check if order exists
        const existingOrder = await db.query.orders.findFirst({
            where: eq(orders.id, id),
        });

        if (!existingOrder) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        // Validate status transition
        const validTransitions: Record<string, string[]> = {
            pending: ["confirmed", "cancelled"],
            confirmed: ["processing", "cancelled"],
            processing: ["shipped", "cancelled"],
            shipped: ["delivered"],
            delivered: [],
            cancelled: [],
        };

        const currentStatus = existingOrder.status;
        const newStatus = validatedData.data.status;

        if (!validTransitions[currentStatus]?.includes(newStatus)) {
            return NextResponse.json(
                {
                    error: `Cannot transition from ${currentStatus} to ${newStatus}`,
                    validTransitions: validTransitions[currentStatus],
                },
                { status: 400 }
            );
        }

        // Update order status
        const [updatedOrder] = await db
            .update(orders)
            .set({
                status: newStatus,
                updatedAt: new Date(),
            })
            .where(eq(orders.id, id))
            .returning();

        return NextResponse.json({
            message: "Order status updated successfully",
            order: updatedOrder,
        });
    } catch (error) {
        console.error("Error updating order:", error);
        return NextResponse.json(
            { error: "Failed to update order" },
            { status: 500 }
        );
    }
}
