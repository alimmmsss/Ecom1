"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Eye, X, Check } from "lucide-react";
import { cn, formatPrice, getDiscountPercentage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface ProductCardProps {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    discountPrice?: string | null;
    images: string[];
    category?: {
        name: string;
        slug: string;
    } | null;
    variants?: {
        id: string;
        size: string;
        color: string;
        colorHex?: string;
        stockCount: number;
    }[];
    isNewArrival?: boolean;
    isBestSeller?: boolean;
    className?: string;
    description?: string;
}

export function ProductCard({
    id,
    name,
    slug,
    basePrice,
    discountPrice,
    images,
    category,
    variants = [],
    isNewArrival,
    isBestSeller,
    className,
    description,
}: ProductCardProps) {
    const { addItem, openCart } = useCartStore();
    const { toggleItem, isInWishlist } = useWishlistStore();
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [addedSize, setAddedSize] = useState<string | null>(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const isWishlisted = isMounted ? isInWishlist(id) : false;

    const price = parseFloat(basePrice);
    const salePrice = discountPrice ? parseFloat(discountPrice) : null;
    const discount = salePrice ? getDiscountPercentage(price, salePrice) : 0;

    const primaryImage = images[0] || "/images/placeholder-product.jpg";
    const secondaryImage = images[1] || primaryImage;

    const inStock = variants.some((v) => v.stockCount > 0);
    const availableSizes = [...new Set(variants.filter((v) => v.stockCount > 0).map((v) => v.size))];
    const availableColors = [...new Set(variants.filter((v) => v.stockCount > 0).map((v) => v.color))];

    // Add to cart with specific size
    const handleAddToCartWithSize = (size: string, e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        const variant = variants.find((v) => v.size === size && v.stockCount > 0);
        if (!variant) return;

        addItem({
            productId: id,
            variantId: variant.id,
            name,
            image: primaryImage,
            size: variant.size,
            color: variant.color,
            price: salePrice || price,
            quantity: 1,
        });

        // Show feedback
        setAddedSize(size);
        setTimeout(() => setAddedSize(null), 1500);

        openCart();
    };

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!inStock || variants.length === 0) return;

        // Add first available variant to cart
        const firstAvailableVariant = variants.find((v) => v.stockCount > 0);
        if (!firstAvailableVariant) return;

        addItem({
            productId: id,
            variantId: firstAvailableVariant.id,
            name,
            image: primaryImage,
            size: firstAvailableVariant.size,
            color: firstAvailableVariant.color,
            price: salePrice || price,
            quantity: 1,
        });

        openCart();
    };

    const handleQuickView = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsQuickViewOpen(true);
    };

    return (
        <>
            <div
                className={cn(
                    "group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300",
                    className
                )}
            >
                {/* Image Container */}
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
                    <Link href={`/products/${slug}`}>
                        {/* Primary Image */}
                        <Image
                            src={primaryImage}
                            alt={name}
                            fill
                            className="object-cover transition-opacity duration-500 group-hover:opacity-0"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                        {/* Secondary Image (hover) */}
                        <Image
                            src={secondaryImage}
                            alt={`${name} - alternate view`}
                            fill
                            className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                    </Link>

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {discount > 0 && (
                            <Badge className="bg-red-500 hover:bg-red-600 text-white font-semibold">
                                -{discount}%
                            </Badge>
                        )}
                        {isNewArrival && (
                            <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold">
                                New
                            </Badge>
                        )}
                        {isBestSeller && (
                            <Badge className="bg-amber-500 hover:bg-amber-600 text-white font-semibold">
                                Best Seller
                            </Badge>
                        )}
                        {!inStock && (
                            <Badge variant="secondary" className="bg-gray-800 text-white">
                                Out of Stock
                            </Badge>
                        )}
                    </div>

                    {/* Wishlist Button */}
                    <button
                        className={cn(
                            "absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all",
                            isWishlisted
                                ? "bg-red-500 text-white hover:bg-red-600"
                                : "bg-white/80 hover:bg-white hover:text-red-500"
                        )}
                        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleItem({
                                productId: id,
                                name,
                                slug,
                                image: primaryImage,
                                price: salePrice || price,
                                originalPrice: salePrice ? price : undefined,
                                category: category?.name,
                            });
                        }}
                    >
                        <Heart className={cn("w-5 h-5", isWishlisted && "fill-current")} />
                    </button>

                    {/* Quick Actions Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/60 to-transparent">
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                className="flex-1 bg-white text-black hover:bg-gray-100"
                                onClick={handleQuickAdd}
                                disabled={!inStock}
                            >
                                <ShoppingCart className="w-4 h-4 mr-2" />
                                {inStock ? "Quick Add" : "Sold Out"}
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                className="bg-white/10 border-white text-white hover:bg-white hover:text-black"
                                onClick={handleQuickView}
                            >
                                <Eye className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Product Info */}
                <div className="p-3 md:p-4">
                    {/* Category */}
                    {category && (
                        <Link
                            href={`/products?category=${category.slug}`}
                            className="text-[10px] md:text-xs text-gray-500 hover:text-gray-700 uppercase tracking-wide"
                        >
                            {category.name}
                        </Link>
                    )}

                    {/* Product Name */}
                    <Link href={`/products/${slug}`}>
                        <h3 className="mt-1 text-sm md:text-base font-medium text-gray-900 line-clamp-2 hover:text-gray-700 transition-colors">
                            {name}
                        </h3>
                    </Link>

                    {/* Clickable Size Buttons */}
                    {availableSizes.length > 0 && (
                        <div className="mt-2 flex gap-1 flex-wrap">
                            {availableSizes.slice(0, 4).map((size) => (
                                <button
                                    key={size}
                                    onClick={(e) => handleAddToCartWithSize(size, e)}
                                    className={cn(
                                        "text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 rounded border transition-all cursor-pointer",
                                        addedSize === size
                                            ? "bg-green-500 border-green-500 text-white"
                                            : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-black hover:text-white hover:border-black"
                                    )}
                                    title={`Add size ${size} to cart`}
                                >
                                    {addedSize === size ? (
                                        <Check className="w-3 h-3 inline" />
                                    ) : (
                                        size
                                    )}
                                </button>
                            ))}
                            {availableSizes.length > 4 && (
                                <span className="text-[10px] md:text-xs px-1.5 py-0.5 md:px-2 md:py-1 text-gray-400">
                                    +{availableSizes.length - 4}
                                </span>
                            )}
                        </div>
                    )}

                    {/* Price */}
                    <div className="mt-2 md:mt-3 flex items-center gap-1.5 md:gap-2">
                        {salePrice ? (
                            <>
                                <span className="text-base md:text-lg font-bold text-red-600">
                                    {formatPrice(salePrice)}
                                </span>
                                <span className="text-xs md:text-sm text-gray-400 line-through">
                                    {formatPrice(price)}
                                </span>
                            </>
                        ) : (
                            <span className="text-base md:text-lg font-bold text-gray-900">
                                {formatPrice(price)}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick View Modal */}
            <Dialog open={isQuickViewOpen} onOpenChange={setIsQuickViewOpen}>
                <DialogContent className="max-w-4xl p-0 overflow-hidden">
                    <div className="grid md:grid-cols-2">
                        {/* Image */}
                        <div className="relative aspect-square bg-gray-100">
                            <Image
                                src={primaryImage}
                                alt={name}
                                fill
                                className="object-cover"
                            />
                            {discount > 0 && (
                                <Badge className="absolute top-4 left-4 bg-red-500 text-white">
                                    -{discount}% OFF
                                </Badge>
                            )}
                        </div>

                        {/* Details */}
                        <div className="p-6 flex flex-col">
                            <DialogHeader>
                                <p className="text-sm text-gray-500 uppercase tracking-wide">
                                    {category?.name}
                                </p>
                                <DialogTitle className="text-2xl font-bold">
                                    {name}
                                </DialogTitle>
                            </DialogHeader>

                            {/* Price */}
                            <div className="mt-4 flex items-center gap-3">
                                {salePrice ? (
                                    <>
                                        <span className="text-2xl font-bold text-red-600">
                                            {formatPrice(salePrice)}
                                        </span>
                                        <span className="text-lg text-gray-400 line-through">
                                            {formatPrice(price)}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-2xl font-bold">
                                        {formatPrice(price)}
                                    </span>
                                )}
                            </div>

                            {/* Description */}
                            <p className="mt-4 text-gray-600">
                                {description || "Premium quality product with excellent craftsmanship."}
                            </p>

                            {/* Size Selection */}
                            {availableSizes.length > 0 && (
                                <div className="mt-6">
                                    <p className="text-sm font-medium mb-2">Select Size:</p>
                                    <div className="flex gap-2 flex-wrap">
                                        {availableSizes.map((size) => (
                                            <button
                                                key={size}
                                                onClick={() => setSelectedSize(size)}
                                                className={cn(
                                                    "px-4 py-2 border rounded-lg text-sm font-medium transition-all",
                                                    selectedSize === size
                                                        ? "bg-black text-white border-black"
                                                        : "bg-white text-gray-700 border-gray-300 hover:border-black"
                                                )}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Colors */}
                            {availableColors.length > 0 && (
                                <div className="mt-4">
                                    <p className="text-sm font-medium mb-2">Available Colors:</p>
                                    <div className="flex gap-2">
                                        {availableColors.map((color) => (
                                            <span
                                                key={color}
                                                className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                                            >
                                                {color}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="mt-auto pt-6 space-y-3">
                                <Button
                                    className="w-full"
                                    size="lg"
                                    onClick={() => {
                                        if (selectedSize) {
                                            handleAddToCartWithSize(selectedSize);
                                            setIsQuickViewOpen(false);
                                        } else if (availableSizes.length > 0) {
                                            handleAddToCartWithSize(availableSizes[0]);
                                            setIsQuickViewOpen(false);
                                        }
                                    }}
                                    disabled={!inStock}
                                >
                                    <ShoppingCart className="w-5 h-5 mr-2" />
                                    {selectedSize ? `Add Size ${selectedSize} to Cart` : "Add to Cart"}
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    asChild
                                >
                                    <Link href={`/products/${slug}`}>
                                        View Full Details
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
