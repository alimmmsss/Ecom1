"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
    Eye,
    MoreHorizontal,
    Package,
    Truck,
    CheckCircle,
    XCircle,
    Clock,
    RefreshCw,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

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

interface OrdersTableProps {
    orders: Order[];
    onStatusUpdate?: (orderId: string, newStatus: OrderStatus) => Promise<void>;
    isLoading?: boolean;
}

const statusConfig: Record<
    OrderStatus,
    { label: string; color: string; icon: React.ReactNode }
> = {
    pending: {
        label: "Pending",
        color: "bg-yellow-100 text-yellow-800 border-yellow-200",
        icon: <Clock className="w-3 h-3" />,
    },
    confirmed: {
        label: "Confirmed",
        color: "bg-blue-100 text-blue-800 border-blue-200",
        icon: <CheckCircle className="w-3 h-3" />,
    },
    processing: {
        label: "Processing",
        color: "bg-purple-100 text-purple-800 border-purple-200",
        icon: <RefreshCw className="w-3 h-3" />,
    },
    shipped: {
        label: "Shipped",
        color: "bg-indigo-100 text-indigo-800 border-indigo-200",
        icon: <Truck className="w-3 h-3" />,
    },
    delivered: {
        label: "Delivered",
        color: "bg-green-100 text-green-800 border-green-200",
        icon: <Package className="w-3 h-3" />,
    },
    cancelled: {
        label: "Cancelled",
        color: "bg-red-100 text-red-800 border-red-200",
        icon: <XCircle className="w-3 h-3" />,
    },
};

const validTransitions: Record<OrderStatus, OrderStatus[]> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
};

export function OrdersTable({
    orders,
    onStatusUpdate,
    isLoading,
}: OrdersTableProps) {
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

    const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
        if (!onStatusUpdate) return;

        setUpdatingOrderId(orderId);
        try {
            await onStatusUpdate(orderId, newStatus);
        } finally {
            setUpdatingOrderId(null);
        }
    };

    const formatDate = (date: Date | string) => {
        const d = typeof date === "string" ? new Date(date) : date;
        return format(d, "MMM dd, yyyy HH:mm");
    };

    if (orders.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-lg border">
                <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No orders yet</h3>
                <p className="text-gray-500 mt-1">
                    Orders will appear here once customers start purchasing.
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="bg-white rounded-lg border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-50">
                            <TableHead className="font-semibold">Order</TableHead>
                            <TableHead className="font-semibold">Customer</TableHead>
                            <TableHead className="font-semibold">Items</TableHead>
                            <TableHead className="font-semibold">Total</TableHead>
                            <TableHead className="font-semibold">Status</TableHead>
                            <TableHead className="font-semibold">Date</TableHead>
                            <TableHead className="text-right font-semibold">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => {
                            const status = statusConfig[order.status];
                            const canTransition = validTransitions[order.status].length > 0;

                            return (
                                <TableRow key={order.id} className="hover:bg-gray-50">
                                    {/* Order Number */}
                                    <TableCell>
                                        <div className="font-medium text-gray-900">
                                            #{order.orderNumber}
                                        </div>
                                        <div className="text-xs text-gray-500">{order.id.slice(0, 8)}...</div>
                                    </TableCell>

                                    {/* Customer */}
                                    <TableCell>
                                        <div className="font-medium text-gray-900">
                                            {order.user?.name || order.shippingAddress.fullName}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {order.user?.email || order.guestEmail || "Guest"}
                                        </div>
                                    </TableCell>

                                    {/* Items Count */}
                                    <TableCell>
                                        <div className="text-gray-900">
                                            {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {order.items.length} product(s)
                                        </div>
                                    </TableCell>

                                    {/* Total */}
                                    <TableCell>
                                        <div className="font-semibold text-gray-900">
                                            {formatPrice(order.totalAmount)}
                                        </div>
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell>
                                        {canTransition && onStatusUpdate ? (
                                            <Select
                                                value={order.status}
                                                onValueChange={(value) =>
                                                    handleStatusChange(order.id, value as OrderStatus)
                                                }
                                                disabled={updatingOrderId === order.id}
                                            >
                                                <SelectTrigger className="w-[140px]">
                                                    <SelectValue>
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                "flex items-center gap-1",
                                                                status.color
                                                            )}
                                                        >
                                                            {status.icon}
                                                            {status.label}
                                                        </Badge>
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={order.status} disabled>
                                                        <div className="flex items-center gap-2">
                                                            {status.icon}
                                                            {status.label} (current)
                                                        </div>
                                                    </SelectItem>
                                                    {validTransitions[order.status].map((nextStatus) => (
                                                        <SelectItem key={nextStatus} value={nextStatus}>
                                                            <div className="flex items-center gap-2">
                                                                {statusConfig[nextStatus].icon}
                                                                {statusConfig[nextStatus].label}
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <Badge
                                                variant="outline"
                                                className={cn("flex items-center gap-1 w-fit", status.color)}
                                            >
                                                {status.icon}
                                                {status.label}
                                            </Badge>
                                        )}
                                    </TableCell>

                                    {/* Date */}
                                    <TableCell>
                                        <div className="text-gray-900">{formatDate(order.createdAt)}</div>
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setSelectedOrder(order)}
                                            >
                                                <Eye className="w-4 h-4 mr-1" />
                                                View
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            {/* Order Details Dialog */}
            <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    {selectedOrder && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-3">
                                    Order #{selectedOrder.orderNumber}
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            "flex items-center gap-1",
                                            statusConfig[selectedOrder.status].color
                                        )}
                                    >
                                        {statusConfig[selectedOrder.status].icon}
                                        {statusConfig[selectedOrder.status].label}
                                    </Badge>
                                </DialogTitle>
                                <DialogDescription>
                                    Placed on {formatDate(selectedOrder.createdAt)}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-6 mt-4">
                                {/* Customer Info */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Customer</h4>
                                        <div className="text-sm text-gray-600 space-y-1">
                                            <p>{selectedOrder.user?.name || selectedOrder.shippingAddress.fullName}</p>
                                            <p>{selectedOrder.user?.email || selectedOrder.guestEmail}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Shipping Address</h4>
                                        <div className="text-sm text-gray-600 space-y-1">
                                            <p>{selectedOrder.shippingAddress.fullName}</p>
                                            <p>{selectedOrder.shippingAddress.phone}</p>
                                            <p>{selectedOrder.shippingAddress.address}</p>
                                            <p>
                                                {selectedOrder.shippingAddress.city},{" "}
                                                {selectedOrder.shippingAddress.country}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div>
                                    <h4 className="font-medium text-gray-900 mb-3">Order Items</h4>
                                    <div className="border rounded-lg divide-y">
                                        {selectedOrder.items.map((item) => (
                                            <div key={item.id} className="p-4 flex justify-between items-center">
                                                <div>
                                                    <p className="font-medium text-gray-900">{item.productName}</p>
                                                    {item.variantInfo && (
                                                        <p className="text-sm text-gray-500">{item.variantInfo}</p>
                                                    )}
                                                    <p className="text-sm text-gray-500">
                                                        {formatPrice(item.priceAtPurchase)} × {item.quantity}
                                                    </p>
                                                </div>
                                                <div className="font-semibold">
                                                    {formatPrice(item.totalPrice)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Order Total */}
                                <div className="border-t pt-4">
                                    <div className="flex justify-between text-lg font-semibold">
                                        <span>Total</span>
                                        <span>{formatPrice(selectedOrder.totalAmount)}</span>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
