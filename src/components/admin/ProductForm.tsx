"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface Variant {
    id?: string;
    size: string;
    color: string;
    colorHex: string;
    stockCount: number;
    priceModifier: string;
}

interface Category {
    id: string;
    name: string;
    slug: string;
}

interface ProductFormData {
    name: string;
    description: string;
    basePrice: string;
    discountPrice: string;
    categoryId: string;
    images: string[];
    isActive: boolean;
    isNewArrival: boolean;
    isBestSeller: boolean;
    isFeatured: boolean;
    variants: Variant[];
}

interface ProductFormProps {
    initialData?: ProductFormData & { id?: string };
    isEditing?: boolean;
}

const defaultVariant: Variant = {
    size: "",
    color: "",
    colorHex: "#000000",
    stockCount: 0,
    priceModifier: "0",
};

const defaultFormData: ProductFormData = {
    name: "",
    description: "",
    basePrice: "",
    discountPrice: "",
    categoryId: "",
    images: [],
    isActive: true,
    isNewArrival: false,
    isBestSeller: false,
    isFeatured: false,
    variants: [{ ...defaultVariant }],
};

export function ProductForm({ initialData, isEditing = false }: ProductFormProps) {
    const router = useRouter();
    const [formData, setFormData] = useState<ProductFormData>(
        initialData || defaultFormData
    );
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch("/api/categories");
            if (response.ok) {
                const data = await response.json();
                setCategories(data.categories);
            }
        } catch (error) {
            console.error("Error fetching categories:", error);
            // Use default categories if API not available
            setCategories([
                { id: "1", name: "Men", slug: "men" },
                { id: "2", name: "Women", slug: "women" },
                { id: "3", name: "Kids", slug: "kids" },
            ]);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleCategoryChange = (value: string) => {
        setFormData((prev) => ({ ...prev, categoryId: value }));
    };

    const handleImagesChange = (newImages: string[]) => {
        setFormData((prev) => ({ ...prev, images: newImages }));
    };

    const handleVariantChange = (
        index: number,
        field: keyof Variant,
        value: string | number
    ) => {
        setFormData((prev) => ({
            ...prev,
            variants: prev.variants.map((v, i) =>
                i === index ? { ...v, [field]: value } : v
            ),
        }));
    };

    const handleAddVariant = () => {
        setFormData((prev) => ({
            ...prev,
            variants: [...prev.variants, { ...defaultVariant }],
        }));
    };

    const handleRemoveVariant = (index: number) => {
        if (formData.variants.length > 1) {
            setFormData((prev) => ({
                ...prev,
                variants: prev.variants.filter((_, i) => i !== index),
            }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = "Product name is required";
        }
        if (!formData.basePrice || parseFloat(formData.basePrice) <= 0) {
            newErrors.basePrice = "Valid base price is required";
        }
        if (formData.variants.some((v) => !v.size || !v.color)) {
            newErrors.variants = "All variants must have size and color";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);

        try {
            const url = isEditing
                ? `/api/products/${initialData?.id}`
                : "/api/products";
            const method = isEditing ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                router.push("/admin/products");
                router.refresh();
            } else {
                const data = await response.json();
                setErrors({ submit: data.error || "Failed to save product" });
            }
        } catch (error) {
            console.error("Error saving product:", error);
            setErrors({ submit: "An error occurred. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/admin/products">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">
                            {isEditing ? "Edit Product" : "Add New Product"}
                        </h1>
                        <p className="text-gray-500 text-sm">
                            {isEditing
                                ? "Update product information"
                                : "Create a new product listing"}
                        </p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" type="button" asChild>
                        <Link href="/admin/products">Cancel</Link>
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        {isEditing ? "Update Product" : "Create Product"}
                    </Button>
                </div>
            </div>

            {errors.submit && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
                    {errors.submit}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="name">Product Name *</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g., Classic Cotton T-Shirt"
                                    className={errors.name ? "border-red-500" : ""}
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-500 mt-1">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe your product..."
                                    rows={4}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Images */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Images</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ImageUpload
                                images={formData.images}
                                onImagesChange={handleImagesChange}
                                maxImages={6}
                            />
                        </CardContent>
                    </Card>

                    {/* Variants */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Variants</CardTitle>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleAddVariant}
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Variant
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {errors.variants && (
                                <p className="text-sm text-red-500 mb-4">{errors.variants}</p>
                            )}

                            <div className="space-y-4">
                                {formData.variants.map((variant, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-5 gap-3 items-end p-4 bg-gray-50 rounded-lg"
                                    >
                                        <div>
                                            <Label>Size</Label>
                                            <Input
                                                value={variant.size}
                                                onChange={(e) =>
                                                    handleVariantChange(index, "size", e.target.value)
                                                }
                                                placeholder="S, M, L..."
                                            />
                                        </div>
                                        <div>
                                            <Label>Color</Label>
                                            <Input
                                                value={variant.color}
                                                onChange={(e) =>
                                                    handleVariantChange(index, "color", e.target.value)
                                                }
                                                placeholder="Black, White..."
                                            />
                                        </div>
                                        <div>
                                            <Label>Color Hex</Label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="color"
                                                    value={variant.colorHex}
                                                    onChange={(e) =>
                                                        handleVariantChange(index, "colorHex", e.target.value)
                                                    }
                                                    className="w-10 h-10 rounded cursor-pointer"
                                                />
                                                <Input
                                                    value={variant.colorHex}
                                                    onChange={(e) =>
                                                        handleVariantChange(index, "colorHex", e.target.value)
                                                    }
                                                    className="flex-1"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label>Stock</Label>
                                            <Input
                                                type="number"
                                                value={variant.stockCount}
                                                onChange={(e) =>
                                                    handleVariantChange(
                                                        index,
                                                        "stockCount",
                                                        parseInt(e.target.value) || 0
                                                    )
                                                }
                                                min={0}
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="flex-1">
                                                <Label>Price +/-</Label>
                                                <Input
                                                    type="number"
                                                    value={variant.priceModifier}
                                                    onChange={(e) =>
                                                        handleVariantChange(
                                                            index,
                                                            "priceModifier",
                                                            e.target.value
                                                        )
                                                    }
                                                    step="0.01"
                                                />
                                            </div>
                                            {formData.variants.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-600 hover:bg-red-50 self-end"
                                                    onClick={() => handleRemoveVariant(index)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Pricing */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Pricing</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="basePrice">Base Price ($) *</Label>
                                <Input
                                    id="basePrice"
                                    name="basePrice"
                                    type="number"
                                    value={formData.basePrice}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                    className={errors.basePrice ? "border-red-500" : ""}
                                />
                                {errors.basePrice && (
                                    <p className="text-sm text-red-500 mt-1">{errors.basePrice}</p>
                                )}
                            </div>
                            <div>
                                <Label htmlFor="discountPrice">
                                    Discount Price ($){" "}
                                    <span className="text-gray-400 font-normal">- Optional</span>
                                </Label>
                                <Input
                                    id="discountPrice"
                                    name="discountPrice"
                                    type="number"
                                    value={formData.discountPrice}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Category */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Category</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Select
                                value={formData.categoryId}
                                onValueChange={handleCategoryChange}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </CardContent>
                    </Card>

                    {/* Status */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Status & Tags</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isActive"
                                    checked={formData.isActive}
                                    onChange={handleChange}
                                    className="w-4 h-4 rounded"
                                />
                                <span>Active (visible on store)</span>
                            </label>

                            <Separator />

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isNewArrival"
                                    checked={formData.isNewArrival}
                                    onChange={handleChange}
                                    className="w-4 h-4 rounded"
                                />
                                <span>New Arrival</span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isBestSeller"
                                    checked={formData.isBestSeller}
                                    onChange={handleChange}
                                    className="w-4 h-4 rounded"
                                />
                                <span>Best Seller</span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isFeatured"
                                    checked={formData.isFeatured}
                                    onChange={handleChange}
                                    className="w-4 h-4 rounded"
                                />
                                <span>Featured</span>
                            </label>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
    );
}
