"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Truck, Check, ChevronRight, Loader2 } from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/stores/cart-store";

const steps = [
    { id: "shipping", title: "Shipping" },
    { id: "payment", title: "Payment" },
    { id: "review", title: "Review" },
];

export default function CheckoutPage() {
    const router = useRouter();
    const { items, getTotalPrice, clearCart } = useCartStore();
    const [currentStep, setCurrentStep] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState<string | null>(null);

    const [shippingInfo, setShippingInfo] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        postalCode: "",
        country: "Bangladesh",
    });

    const [paymentMethod, setPaymentMethod] = useState("cod");

    const totalPrice = getTotalPrice();
    const shippingCost = totalPrice >= 100 ? 0 : 10;
    const grandTotal = totalPrice + shippingCost;

    const handleShippingSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentStep(1);
    };

    const handlePaymentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentStep(2);
    };

    const handlePlaceOrder = async () => {
        setIsProcessing(true);

        try {
            const orderData = {
                guestEmail: shippingInfo.email,
                guestPhone: shippingInfo.phone,
                shippingAddress: {
                    fullName: shippingInfo.fullName,
                    phone: shippingInfo.phone,
                    address: shippingInfo.address,
                    city: shippingInfo.city,
                    postalCode: shippingInfo.postalCode,
                    country: shippingInfo.country,
                },
                items: items.map((item) => ({
                    productId: item.productId,
                    variantId: item.variantId,
                    productName: item.name,
                    variantInfo: `${item.size} / ${item.color}`,
                    quantity: item.quantity,
                    priceAtPurchase: item.price,
                })),
                paymentMethod,
            };

            const response = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData),
            });

            const data = await response.json();

            if (response.ok) {
                setOrderId(data.order.orderNumber);
                setOrderPlaced(true);
                clearCart();
            } else {
                alert(data.error || "Failed to place order");
            }
        } catch (error) {
            console.error("Error placing order:", error);
            alert("An error occurred. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    if (items.length === 0 && !orderPlaced) {
        return (
            <div className="container mx-auto px-4 py-16 text-center">
                <div className="text-6xl mb-4">🛒</div>
                <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
                <p className="text-gray-600 mb-6">
                    Add some products before checking out.
                </p>
                <Button asChild>
                    <Link href="/products">Continue Shopping</Link>
                </Button>
            </div>
        );
    }

    if (orderPlaced) {
        return (
            <div className="container mx-auto px-4 py-16 text-center max-w-lg">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check className="w-10 h-10 text-green-600" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
                <p className="text-gray-600 mb-4">
                    Thank you for your order. Your order number is:
                </p>
                <p className="text-xl font-mono font-bold text-black mb-6">{orderId}</p>
                <p className="text-gray-600 mb-8">
                    We'll send you an email confirmation shortly.
                </p>
                <div className="flex gap-4 justify-center">
                    <Button variant="outline" asChild>
                        <Link href={`/track-order?id=${orderId}`}>Track Order</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/products">Continue Shopping</Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Checkout</h1>

            {/* Steps Progress */}
            <div className="flex items-center justify-center mb-12">
                {steps.map((step, index) => (
                    <div key={step.id} className="flex items-center">
                        <div
                            className={cn(
                                "flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors",
                                index <= currentStep
                                    ? "bg-black text-white"
                                    : "bg-gray-200 text-gray-500"
                            )}
                        >
                            {index < currentStep ? (
                                <Check className="w-5 h-5" />
                            ) : (
                                index + 1
                            )}
                        </div>
                        <span
                            className={cn(
                                "ml-2 hidden sm:block",
                                index <= currentStep ? "text-black font-medium" : "text-gray-500"
                            )}
                        >
                            {step.title}
                        </span>
                        {index < steps.length - 1 && (
                            <ChevronRight className="w-5 h-5 mx-4 text-gray-300" />
                        )}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Main Content */}
                <div className="lg:col-span-2">
                    {/* Shipping Step */}
                    {currentStep === 0 && (
                        <form onSubmit={handleShippingSubmit} className="space-y-6">
                            <div className="bg-white rounded-xl border p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <Truck className="w-6 h-6" />
                                    <h2 className="text-xl font-semibold">Shipping Information</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <Label htmlFor="fullName">Full Name</Label>
                                        <Input
                                            id="fullName"
                                            value={shippingInfo.fullName}
                                            onChange={(e) =>
                                                setShippingInfo({ ...shippingInfo, fullName: e.target.value })
                                            }
                                            required
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={shippingInfo.email}
                                            onChange={(e) =>
                                                setShippingInfo({ ...shippingInfo, email: e.target.value })
                                            }
                                            required
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input
                                            id="phone"
                                            value={shippingInfo.phone}
                                            onChange={(e) =>
                                                setShippingInfo({ ...shippingInfo, phone: e.target.value })
                                            }
                                            required
                                            className="mt-1"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <Label htmlFor="address">Street Address</Label>
                                        <Input
                                            id="address"
                                            value={shippingInfo.address}
                                            onChange={(e) =>
                                                setShippingInfo({ ...shippingInfo, address: e.target.value })
                                            }
                                            required
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="city">City</Label>
                                        <Input
                                            id="city"
                                            value={shippingInfo.city}
                                            onChange={(e) =>
                                                setShippingInfo({ ...shippingInfo, city: e.target.value })
                                            }
                                            required
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="postalCode">Postal Code</Label>
                                        <Input
                                            id="postalCode"
                                            value={shippingInfo.postalCode}
                                            onChange={(e) =>
                                                setShippingInfo({ ...shippingInfo, postalCode: e.target.value })
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                            </div>

                            <Button type="submit" className="w-full" size="lg">
                                Continue to Payment
                            </Button>
                        </form>
                    )}

                    {/* Payment Step */}
                    {currentStep === 1 && (
                        <form onSubmit={handlePaymentSubmit} className="space-y-6">
                            <div className="bg-white rounded-xl border p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <CreditCard className="w-6 h-6" />
                                    <h2 className="text-xl font-semibold">Payment Method</h2>
                                </div>

                                <div className="space-y-3">
                                    <label
                                        className={cn(
                                            "flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors",
                                            paymentMethod === "cod"
                                                ? "border-black bg-gray-50"
                                                : "border-gray-200 hover:border-gray-300"
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="cod"
                                            checked={paymentMethod === "cod"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            className="w-4 h-4"
                                        />
                                        <div>
                                            <p className="font-medium">Cash on Delivery</p>
                                            <p className="text-sm text-gray-500">
                                                Pay when you receive your order
                                            </p>
                                        </div>
                                    </label>

                                    <label
                                        className={cn(
                                            "flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors",
                                            paymentMethod === "card"
                                                ? "border-black bg-gray-50"
                                                : "border-gray-200 hover:border-gray-300"
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="card"
                                            checked={paymentMethod === "card"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            className="w-4 h-4"
                                        />
                                        <div>
                                            <p className="font-medium">Credit/Debit Card</p>
                                            <p className="text-sm text-gray-500">
                                                Pay securely with your card (Coming soon)
                                            </p>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setCurrentStep(0)}
                                >
                                    Back
                                </Button>
                                <Button type="submit" className="flex-1" size="lg">
                                    Review Order
                                </Button>
                            </div>
                        </form>
                    )}

                    {/* Review Step */}
                    {currentStep === 2 && (
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl border p-6">
                                <h2 className="text-xl font-semibold mb-4">Order Review</h2>

                                {/* Shipping Address */}
                                <div className="mb-6">
                                    <h3 className="font-medium text-gray-900 mb-2">
                                        Shipping Address
                                    </h3>
                                    <p className="text-gray-600">
                                        {shippingInfo.fullName}
                                        <br />
                                        {shippingInfo.address}
                                        <br />
                                        {shippingInfo.city}, {shippingInfo.postalCode}
                                        <br />
                                        {shippingInfo.phone}
                                    </p>
                                </div>

                                <Separator className="my-4" />

                                {/* Payment Method */}
                                <div className="mb-6">
                                    <h3 className="font-medium text-gray-900 mb-2">
                                        Payment Method
                                    </h3>
                                    <p className="text-gray-600">
                                        {paymentMethod === "cod"
                                            ? "Cash on Delivery"
                                            : "Credit/Debit Card"}
                                    </p>
                                </div>

                                <Separator className="my-4" />

                                {/* Order Items */}
                                <div>
                                    <h3 className="font-medium text-gray-900 mb-4">
                                        Order Items ({items.length})
                                    </h3>
                                    <div className="space-y-4">
                                        {items.map((item) => (
                                            <div key={item.id} className="flex gap-4">
                                                <div className="w-16 h-20 bg-gray-100 rounded-lg overflow-hidden">
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-medium">{item.name}</p>
                                                    <p className="text-sm text-gray-500">
                                                        {item.size} / {item.color}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        Qty: {item.quantity}
                                                    </p>
                                                </div>
                                                <p className="font-medium">
                                                    {formatPrice(item.price * item.quantity)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setCurrentStep(1)}
                                >
                                    Back
                                </Button>
                                <Button
                                    className="flex-1"
                                    size="lg"
                                    onClick={handlePlaceOrder}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        `Place Order - ${formatPrice(grandTotal)}`
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Order Summary Sidebar */}
                <div className="lg:col-span-1">
                    <div className="bg-gray-50 rounded-xl p-6 sticky top-24">
                        <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

                        <div className="space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-3">
                                    <div className="relative w-16 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                        />
                                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center">
                                            {item.quantity}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm truncate">{item.name}</p>
                                        <p className="text-xs text-gray-500">
                                            {item.size} / {item.color}
                                        </p>
                                        <p className="text-sm font-medium mt-1">
                                            {formatPrice(item.price * item.quantity)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Separator className="my-6" />

                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Subtotal</span>
                                <span>{formatPrice(totalPrice)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Shipping</span>
                                <span>
                                    {shippingCost === 0 ? (
                                        <span className="text-green-600">FREE</span>
                                    ) : (
                                        formatPrice(shippingCost)
                                    )}
                                </span>
                            </div>
                        </div>

                        <Separator className="my-4" />

                        <div className="flex justify-between text-lg font-semibold">
                            <span>Total</span>
                            <span>{formatPrice(grandTotal)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
