"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";

export function WishlistDrawer() {
    const { items, isOpen, closeWishlist, removeItem } = useWishlistStore();
    const { addItem: addToCart, openCart } = useCartStore();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return null;

    const handleMoveToCart = (item: typeof items[0]) => {
        // Add to cart with default variant
        addToCart({
            productId: item.productId,
            variantId: `${item.productId}-default`,
            name: item.name,
            image: item.image,
            size: "One Size",
            color: "Default",
            price: item.price,
            quantity: 1,
        });

        // Remove from wishlist
        removeItem(item.productId);

        // Open cart
        closeWishlist();
        openCart();
    };

    return (
        <Sheet open={isOpen} onOpenChange={closeWishlist}>
            <SheetContent className="w-full sm:max-w-lg flex flex-col">
                <SheetHeader className="border-b pb-4">
                    <SheetTitle className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                        My Wishlist ({items.length})
                    </SheetTitle>
                </SheetHeader>

                {items.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <Heart className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Your wishlist is empty
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Save items you love by clicking the heart icon
                        </p>
                        <Button asChild onClick={closeWishlist}>
                            <Link href="/products">Browse Products</Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="flex-1 overflow-y-auto py-4">
                            <div className="space-y-4">
                                {items.map((item) => (
                                    <div
                                        key={item.productId}
                                        className="flex gap-4 p-3 bg-gray-50 rounded-lg"
                                    >
                                        {/* Image */}
                                        <Link
                                            href={`/products/${item.slug}`}
                                            onClick={closeWishlist}
                                            className="relative w-20 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0"
                                        >
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                            />
                                        </Link>

                                        {/* Details */}
                                        <div className="flex-1 min-w-0">
                                            <Link
                                                href={`/products/${item.slug}`}
                                                onClick={closeWishlist}
                                                className="font-medium text-gray-900 hover:text-gray-700 line-clamp-2"
                                            >
                                                {item.name}
                                            </Link>
                                            {item.category && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {item.category}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="font-bold">
                                                    {formatPrice(item.price)}
                                                </span>
                                                {item.originalPrice && item.originalPrice > item.price && (
                                                    <span className="text-sm text-gray-400 line-through">
                                                        {formatPrice(item.originalPrice)}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex gap-2 mt-3">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="flex-1"
                                                    onClick={() => handleMoveToCart(item)}
                                                >
                                                    <ShoppingCart className="w-3 h-3 mr-1" />
                                                    Add to Cart
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                    onClick={() => removeItem(item.productId)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="border-t pt-4 space-y-3">
                            <Button className="w-full" asChild onClick={closeWishlist}>
                                <Link href="/products">Continue Shopping</Link>
                            </Button>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
