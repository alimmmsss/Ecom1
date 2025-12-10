"use client";

import { useState, useEffect } from "react";
import { OrdersTable } from "@/components/admin/OrdersTable";

type OrderStatus =
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";

interface OrderItem {
    id: string;
    productName: string;
    variantInfo?: string;
    quantity: number;
    priceAtPurchase: string;
    totalPrice: string;
    product?: {
        id: string;
        name: string;
        images?: string[];
    } | null;
}

interface Order {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    totalAmount: string;
    shippingAddress: {
        fullName: string;
        phone: string;
        address: string;
        city: string;
        country: string;
    };
    createdAt: Date | string;
    user?: {
        id: string;
        name: string;
        email: string;
    } | null;
    guestEmail?: string | null;
    items: OrderItem[];
}

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await fetch("/api/orders");
            const data = await response.json();
            if (response.ok) {
                setOrders(data.orders);
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
        try {
            const response = await fetch(`/api/orders/${orderId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });

            if (response.ok) {
                setOrders((prev) =>
                    prev.map((order) =>
                        order.id === orderId ? { ...order, status: newStatus } : order
                    )
                );
            } else {
                const data = await response.json();
                alert(data.error || "Failed to update order status");
            }
        } catch (error) {
            console.error("Error updating order:", error);
            alert("An error occurred");
        }
    };

    if (isLoading) {
        return (
            <div className="p-6 lg:p-8">
                <div className="animate-pulse">
                    <div className="h-8 w-48 bg-gray-200 rounded mb-8" />
                    <div className="bg-white rounded-xl p-6">
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-16 bg-gray-100 rounded" />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 lg:p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
                <p className="text-gray-600 mt-1">
                    Manage and track all customer orders
                </p>
            </div>

            <OrdersTable orders={orders} onStatusUpdate={handleStatusUpdate} />
        </div>
    );
}
