import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders, orderItems, variants, products } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { createOrderSchema } from "@/lib/validations";
import { generateOrderNumber } from "@/lib/utils";

// ============================================
// GET ALL ORDERS
// ============================================

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        const status = searchParams.get("status");
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const offset = (page - 1) * limit;

        // TODO: Add authentication check
        // For admin: show all orders
        // For user: show only their orders

        const conditions = [];

        if (userId) {
            conditions.push(eq(orders.userId, userId));
        }

        if (status) {
            conditions.push(eq(orders.status, status as "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"));
        }

        const ordersData = await db.query.orders.findMany({
            where: conditions.length > 0 ? and(...conditions) : undefined,
            with: {
                user: {
                    columns: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                items: {
                    with: {
                        product: {
                            columns: {
                                id: true,
                                name: true,
                                images: true,
                            },
                        },
                        variant: true,
                    },
                },
            },
            orderBy: () => desc(orders.createdAt),
            limit,
            offset,
        });

        return NextResponse.json({ orders: ordersData });
    } catch (error) {
        console.error("Error fetching orders:", error);
        return NextResponse.json(
            { error: "Failed to fetch orders" },
            { status: 500 }
        );
    }
}

// ============================================
// CREATE NEW ORDER
// ============================================

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate input
        const validatedData = createOrderSchema.safeParse(body);
        if (!validatedData.success) {
            return NextResponse.json(
                { error: "Invalid input", details: validatedData.error.flatten() },
                { status: 400 }
            );
        }

        const {
            userId,
            guestEmail,
            guestPhone,
            shippingAddress,
            items,
            paymentMethod,
            notes,
        } = validatedData.data;

        // Calculate totals and validate stock
        let subtotal = 0;
        const orderItemsData = [];

        for (const item of items) {
            // Check variant stock
            const variant = await db.query.variants.findFirst({
                where: eq(variants.id, item.variantId),
            });

            if (!variant) {
                return NextResponse.json(
                    { error: `Variant ${item.variantId} not found` },
                    { status: 400 }
                );
            }

            if (variant.stockCount < item.quantity) {
                const product = await db.query.products.findFirst({
                    where: eq(products.id, item.productId),
                });
                return NextResponse.json(
                    {
                        error: `Insufficient stock for ${product?.name || "product"} (${variant.size}/${variant.color}). Available: ${variant.stockCount}`,
                    },
                    { status: 400 }
                );
            }

            const itemTotal = item.priceAtPurchase * item.quantity;
            subtotal += itemTotal;

            orderItemsData.push({
                productId: item.productId,
                variantId: item.variantId,
                productName: item.productName,
                variantInfo: item.variantInfo || `${variant.size} / ${variant.color}`,
                quantity: item.quantity,
                priceAtPurchase: item.priceAtPurchase.toString(),
                totalPrice: itemTotal.toString(),
            });
        }

        // Calculate shipping (free over $100, otherwise $10)
        const shippingCost = subtotal >= 100 ? 0 : 10;
        const totalAmount = subtotal + shippingCost;

        // Generate order number
        const orderNumber = generateOrderNumber();

        // Create order in transaction
        const [newOrder] = await db
            .insert(orders)
            .values({
                orderNumber,
                userId: userId || null,
                guestEmail: guestEmail || null,
                guestPhone: guestPhone || null,
                status: "pending",
                subtotal: subtotal.toString(),
                shippingCost: shippingCost.toString(),
                discount: "0",
                totalAmount: totalAmount.toString(),
                shippingAddress,
                paymentMethod: paymentMethod || "cod",
                paymentStatus: "unpaid",
                notes,
            })
            .returning();

        // Create order items
        const createdItems = await db
            .insert(orderItems)
            .values(
                orderItemsData.map((item) => ({
                    ...item,
                    orderId: newOrder.id,
                }))
            )
            .returning();

        // Update variant stock
        for (const item of items) {
            await db
                .update(variants)
                .set({
                    stockCount: variants.stockCount,
                })
                .where(eq(variants.id, item.variantId));

            // Decrement stock
            const variant = await db.query.variants.findFirst({
                where: eq(variants.id, item.variantId),
            });
            if (variant) {
                await db
                    .update(variants)
                    .set({ stockCount: variant.stockCount - item.quantity })
                    .where(eq(variants.id, item.variantId));
            }
        }

        return NextResponse.json(
            {
                message: "Order created successfully",
                order: {
                    ...newOrder,
                    items: createdItems,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating order:", error);
        return NextResponse.json(
            { error: "Failed to create order" },
            { status: 500 }
        );
    }
}
