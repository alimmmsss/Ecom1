"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cart-store";

export function CartDrawer() {
    const [isMounted, setIsMounted] = useState(false);
    const {
        items,
        isOpen,
        closeCart,
        removeItem,
        updateQuantity,
        getTotalPrice,
        clearCart,
    } = useCartStore();

    // Prevent hydration mismatch by only rendering after client mount
    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }

    const totalPrice = getTotalPrice();
    const shippingThreshold = 100;
    const remainingForFreeShipping = Math.max(0, shippingThreshold - totalPrice);

    return (
        <>
            {/* Backdrop */}
            <div
                className={cn(
                    "fixed inset-0 bg-black/50 z-50 transition-opacity",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={closeCart}
            />

            {/* Drawer */}
            <div
                className={cn(
                    "fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-xl transition-transform duration-300 flex flex-col",
                    isOpen ? "translate-x-0" : "translate-x-full"
                )}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5" />
                        <h2 className="text-lg font-semibold">Shopping Cart</h2>
                        <span className="text-sm text-gray-500">({items.length} items)</span>
                    </div>
                    <button
                        onClick={closeCart}
                        className="p-2 hover:bg-gray-100 rounded-full"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Free Shipping Progress */}
                {items.length > 0 && (
                    <div className="px-4 py-3 bg-gray-50 border-b">
                        {remainingForFreeShipping > 0 ? (
                            <>
                                <p className="text-sm text-gray-600 mb-2">
                                    Add <span className="font-semibold">{formatPrice(remainingForFreeShipping)}</span> more for FREE shipping!
                                </p>
                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-green-500 transition-all"
                                        style={{
                                            width: `${Math.min(100, (totalPrice / shippingThreshold) * 100)}%`,
                                        }}
                                    />
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-green-600 font-medium">
                                🎉 You've unlocked FREE shipping!
                            </p>
                        )}
                    </div>
                )}

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                            <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                Your cart is empty
                            </h3>
                            <p className="text-gray-500 mb-6">
                                Looks like you haven't added anything yet.
                            </p>
                            <Button onClick={closeCart} asChild>
                                <Link href="/products">Start Shopping</Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {items.map((item) => (
                                <div key={item.id} className="p-4 flex gap-4">
                                    {/* Product Image */}
                                    <div className="relative w-20 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                        <Image
                                            src={item.image || "/images/placeholder-product.jpg"}
                                            alt={item.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>

                                    {/* Product Details */}
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-900 truncate">
                                            {item.name}
                                        </h4>
                                        <p className="text-sm text-gray-500 mt-0.5">
                                            {item.size} / {item.color}
                                        </p>
                                        <p className="text-sm font-semibold text-gray-900 mt-1">
                                            {formatPrice(item.price)}
                                        </p>

                                        {/* Quantity Controls */}
                                        <div className="flex items-center justify-between mt-3">
                                            <div className="flex items-center border rounded-lg">
                                                <button
                                                    onClick={() =>
                                                        updateQuantity(item.id, item.quantity - 1)
                                                    }
                                                    className="p-1.5 hover:bg-gray-100 transition-colors"
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <Minus className="w-3 h-3" />
                                                </button>
                                                <span className="px-3 text-sm font-medium">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() =>
                                                        updateQuantity(item.id, item.quantity + 1)
                                                    }
                                                    className="p-1.5 hover:bg-gray-100 transition-colors"
                                                >
                                                    <Plus className="w-3 h-3" />
                                                </button>
                                            </div>

                                            <button
                                                onClick={() => removeItem(item.id)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="border-t p-4 space-y-4">
                        {/* Clear Cart */}
                        <button
                            onClick={clearCart}
                            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
                        >
                            Clear cart
                        </button>

                        {/* Totals */}
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Subtotal</span>
                                <span>{formatPrice(totalPrice)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Shipping</span>
                                <span>
                                    {remainingForFreeShipping > 0 ? "Calculated at checkout" : "FREE"}
                                </span>
                            </div>
                            <div className="flex justify-between text-lg font-semibold pt-2 border-t">
                                <span>Total</span>
                                <span>{formatPrice(totalPrice)}</span>
                            </div>
                        </div>

                        {/* Checkout Button */}
                        <Button className="w-full" size="lg" asChild>
                            <Link href="/checkout" onClick={closeCart}>
                                Proceed to Checkout
                            </Link>
                        </Button>

                        {/* Continue Shopping */}
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={closeCart}
                            asChild
                        >
                            <Link href="/products">Continue Shopping</Link>
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}
