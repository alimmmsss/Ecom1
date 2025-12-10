"use client";

import { useState, useMemo } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cart-store";

interface Variant {
    id: string;
    size: string;
    color: string;
    colorHex?: string | null;
    stockCount: number;
    priceModifier?: string | null;
}

interface VariantSelectorProps {
    productId: string;
    productName: string;
    productImage: string;
    basePrice: number;
    variants: Variant[];
    onVariantChange?: (variant: Variant | null) => void;
}

export function VariantSelector({
    productId,
    productName,
    productImage,
    basePrice,
    variants,
    onVariantChange,
}: VariantSelectorProps) {
    const { addItem, openCart } = useCartStore();

    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);

    // Get unique sizes and colors
    const sizes = useMemo(() => {
        const uniqueSizes = [...new Set(variants.map((v) => v.size))];
        return uniqueSizes.map((size) => ({
            size,
            hasStock: variants.some((v) => v.size === size && v.stockCount > 0),
        }));
    }, [variants]);

    const colors = useMemo(() => {
        const filtered = selectedSize
            ? variants.filter((v) => v.size === selectedSize)
            : variants;

        const uniqueColors = [...new Map(filtered.map((v) => [v.color, v])).values()];
        return uniqueColors.map((variant) => ({
            color: variant.color,
            colorHex: variant.colorHex,
            hasStock: variant.stockCount > 0,
        }));
    }, [variants, selectedSize]);

    // Get selected variant
    const selectedVariant = useMemo(() => {
        if (!selectedSize || !selectedColor) return null;
        return variants.find(
            (v) => v.size === selectedSize && v.color === selectedColor
        ) || null;
    }, [variants, selectedSize, selectedColor]);

    // Calculate final price
    const finalPrice = useMemo(() => {
        if (!selectedVariant) return basePrice;
        const modifier = parseFloat(selectedVariant.priceModifier || "0");
        return basePrice + modifier;
    }, [basePrice, selectedVariant]);

    const handleSizeSelect = (size: string) => {
        setSelectedSize(size);
        // Reset color if the new size doesn't have the selected color in stock
        if (selectedColor) {
            const variant = variants.find(
                (v) => v.size === size && v.color === selectedColor && v.stockCount > 0
            );
            if (!variant) {
                setSelectedColor(null);
            }
        }
        onVariantChange?.(null);
    };

    const handleColorSelect = (color: string) => {
        setSelectedColor(color);
        if (selectedSize) {
            const variant = variants.find(
                (v) => v.size === selectedSize && v.color === color
            );
            onVariantChange?.(variant || null);
        }
    };

    const handleAddToCart = () => {
        if (!selectedVariant) return;

        addItem({
            productId,
            variantId: selectedVariant.id,
            name: productName,
            image: productImage,
            size: selectedVariant.size,
            color: selectedVariant.color,
            price: finalPrice,
            quantity,
        });

        openCart();
    };

    const isOutOfStock = !selectedVariant || selectedVariant.stockCount === 0;
    const stockCount = selectedVariant?.stockCount || 0;

    return (
        <div className="space-y-6">
            {/* Size Selector */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-900">Size</span>
                    <button className="text-sm text-gray-500 hover:text-gray-900 underline">
                        Size Guide
                    </button>
                </div>
                <div className="flex flex-wrap gap-2">
                    {sizes.map(({ size, hasStock }) => (
                        <button
                            key={size}
                            onClick={() => hasStock && handleSizeSelect(size)}
                            disabled={!hasStock}
                            className={cn(
                                "px-4 py-2 text-sm font-medium border rounded-lg transition-all",
                                selectedSize === size
                                    ? "bg-black text-white border-black"
                                    : hasStock
                                        ? "bg-white text-gray-900 border-gray-300 hover:border-black"
                                        : "bg-gray-100 text-gray-400 border-gray-200 line-through cursor-not-allowed"
                            )}
                        >
                            {size}
                        </button>
                    ))}
                </div>
            </div>

            {/* Color Selector */}
            {colors.length > 0 && (
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-900">
                            Color: {selectedColor || "Select a color"}
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {colors.map(({ color, colorHex, hasStock }) => (
                            <button
                                key={color}
                                onClick={() => hasStock && handleColorSelect(color)}
                                disabled={!hasStock}
                                className={cn(
                                    "relative w-10 h-10 rounded-full border-2 transition-all",
                                    selectedColor === color
                                        ? "border-black ring-2 ring-black ring-offset-2"
                                        : hasStock
                                            ? "border-gray-300 hover:border-gray-500"
                                            : "border-gray-200 opacity-50 cursor-not-allowed"
                                )}
                                style={{ backgroundColor: colorHex || "#ccc" }}
                                title={color}
                                aria-label={`Select color ${color}`}
                            >
                                {selectedColor === color && (
                                    <Check
                                        className={cn(
                                            "absolute inset-0 m-auto w-5 h-5",
                                            colorHex && colorHex.toLowerCase() !== "#ffffff" && colorHex.toLowerCase() !== "#fff"
                                                ? "text-white"
                                                : "text-black"
                                        )}
                                    />
                                )}
                                {!hasStock && (
                                    <span className="absolute inset-0 flex items-center justify-center">
                                        <span className="w-full h-0.5 bg-gray-400 rotate-45 absolute" />
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Quantity Selector */}
            <div>
                <span className="text-sm font-medium text-gray-900 block mb-3">
                    Quantity
                </span>
                <div className="flex items-center border rounded-lg w-fit">
                    <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50"
                        disabled={quantity <= 1}
                    >
                        −
                    </button>
                    <span className="px-4 py-2 font-medium min-w-[48px] text-center">
                        {quantity}
                    </span>
                    <button
                        onClick={() => setQuantity((q) => Math.min(stockCount || 10, q + 1))}
                        className="px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50"
                        disabled={quantity >= stockCount}
                    >
                        +
                    </button>
                </div>
                {selectedVariant && stockCount > 0 && stockCount <= 5 && (
                    <p className="mt-2 text-sm text-amber-600">
                        Only {stockCount} left in stock!
                    </p>
                )}
            </div>

            {/* Stock Status */}
            {selectedVariant && (
                <div
                    className={cn(
                        "text-sm font-medium",
                        stockCount > 0 ? "text-green-600" : "text-red-600"
                    )}
                >
                    {stockCount > 0 ? `✓ In Stock (${stockCount} available)` : "✗ Out of Stock"}
                </div>
            )}

            {/* Add to Cart Button */}
            <Button
                size="lg"
                className="w-full"
                disabled={!selectedSize || !selectedColor || isOutOfStock}
                onClick={handleAddToCart}
            >
                {!selectedSize
                    ? "Select a Size"
                    : !selectedColor
                        ? "Select a Color"
                        : isOutOfStock
                            ? "Out of Stock"
                            : `Add to Cart - $${finalPrice.toFixed(2)}`}
            </Button>
        </div>
    );
}
