"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Grid, List, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductFilters } from "@/components/storefront/ProductFilters";
import { Skeleton } from "@/components/ui/skeleton";

interface Product {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    discountPrice?: string | null;
    images: string[];
    category?: { name: string; slug: string } | null;
    variants: { id: string; size: string; color: string; stockCount: number }[];
    isNewArrival?: boolean;
    isBestSeller?: boolean;
}

interface ProductGridProps {
    initialProducts?: Product[];
    categorySlug?: string;
    title?: string;
    showNewArrivals?: boolean;
    showBestSellers?: boolean;
    showSale?: boolean;
}

const sortOptions = [
    { label: "Newest", value: "newest" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "Name: A-Z", value: "name" },
];

function ProductSkeleton() {
    return (
        <div className="space-y-3">
            <Skeleton className="aspect-[3/4] rounded-xl" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-16" />
        </div>
    );
}

export function ProductGrid({
    initialProducts = [],
    categorySlug,
    title = "All Products",
    showNewArrivals = false,
    showBestSellers = false,
    showSale = false,
}: ProductGridProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Get category from URL params if not provided as prop
    const urlCategory = searchParams.get("category") || categorySlug;
    const urlNewArrivals = searchParams.get("newArrivals") === "true" || showNewArrivals;
    const urlBestSellers = searchParams.get("bestSellers") === "true" || showBestSellers;
    const urlSale = searchParams.get("sale") === "true" || showSale;

    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [isLoading, setIsLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");
    const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
    const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
    });

    // Determine dynamic title
    const dynamicTitle = urlCategory
        ? `${urlCategory.charAt(0).toUpperCase() + urlCategory.slice(1)}'s Collection`
        : urlNewArrivals
            ? "New Arrivals"
            : urlBestSellers
                ? "Best Sellers"
                : urlSale
                    ? "Sale Items"
                    : title;

    // Fetch products from real API
    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);

            try {
                // Build query params
                const params = new URLSearchParams();
                params.set("limit", "50");
                params.set("sort", sortBy);

                if (urlCategory) params.set("category", urlCategory);
                if (urlNewArrivals) params.set("newArrivals", "true");
                if (urlBestSellers) params.set("bestSellers", "true");
                if (urlSale) params.set("featured", "true"); // Using featured for sale
                if (priceRange.min > 0) params.set("minPrice", priceRange.min.toString());
                if (priceRange.max < 1000) params.set("maxPrice", priceRange.max.toString());

                const response = await fetch(`/api/products?${params.toString()}`, {
                    cache: "no-store", // Always fetch fresh data
                });

                if (response.ok) {
                    const data = await response.json();
                    setProducts(data.products || []);
                    setPagination({
                        page: data.pagination?.page || 1,
                        totalPages: data.pagination?.totalPages || 1,
                        total: data.pagination?.total || data.products?.length || 0,
                    });
                } else {
                    console.error("Failed to fetch products");
                    setProducts([]);
                }
            } catch (error) {
                console.error("Error fetching products:", error);
                setProducts([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, [sortBy, selectedFilters, priceRange, urlCategory, urlNewArrivals, urlBestSellers, urlSale]);

    const handleFilterChange = (key: string, values: string[]) => {
        setSelectedFilters((prev) => ({ ...prev, [key]: values }));
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    const handlePriceChange = (min: number, max: number) => {
        setPriceRange({ min, max });
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    const handleClearAllFilters = () => {
        setSelectedFilters({});
        setPriceRange({ min: 0, max: 1000 });
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    const handleSortChange = (value: string) => {
        setSortBy(value);
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Page Header */}
            <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{dynamicTitle}</h1>
                <p className="mt-2 text-gray-600">
                    {isLoading ? "Loading..." : `${pagination.total} products found`}
                </p>
            </div>

            <div className="flex gap-8">
                {/* Filters Sidebar */}
                <div className="hidden lg:block">
                    <ProductFilters
                        filters={[]}
                        selectedFilters={selectedFilters}
                        priceRange={priceRange}
                        onFilterChange={handleFilterChange}
                        onPriceChange={handlePriceChange}
                        onClearAll={handleClearAllFilters}
                    />
                </div>

                {/* Products Section */}
                <div className="flex-1">
                    {/* Toolbar */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b">
                        <div className="flex items-center gap-4">
                            {/* Mobile Filter Button is handled by ProductFilters */}
                            <div className="lg:hidden">
                                <ProductFilters
                                    filters={[]}
                                    selectedFilters={selectedFilters}
                                    priceRange={priceRange}
                                    onFilterChange={handleFilterChange}
                                    onPriceChange={handlePriceChange}
                                    onClearAll={handleClearAllFilters}
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Sort */}
                            <Select value={sortBy} onValueChange={handleSortChange}>
                                <SelectTrigger className="w-[140px] md:w-[180px]">
                                    <SelectValue placeholder="Sort by" />
                                </SelectTrigger>
                                <SelectContent>
                                    {sortOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {/* View Toggle */}
                            <div className="hidden md:flex items-center border rounded-lg">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={cn(
                                        "p-2 transition-colors",
                                        viewMode === "grid" ? "bg-gray-100" : "hover:bg-gray-50"
                                    )}
                                    aria-label="Grid view"
                                >
                                    <Grid className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setViewMode("list")}
                                    className={cn(
                                        "p-2 transition-colors",
                                        viewMode === "list" ? "bg-gray-100" : "hover:bg-gray-50"
                                    )}
                                    aria-label="List view"
                                >
                                    <List className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Active Filters */}
                    {Object.keys(selectedFilters).some((k) => selectedFilters[k]?.length > 0) && (
                        <div className="flex flex-wrap gap-2 mb-6">
                            {Object.entries(selectedFilters).map(([key, values]) =>
                                values.map((value) => (
                                    <button
                                        key={`${key}-${value}`}
                                        onClick={() =>
                                            handleFilterChange(
                                                key,
                                                values.filter((v) => v !== value)
                                            )
                                        }
                                        className="flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm hover:bg-gray-200 transition-colors"
                                    >
                                        <span className="capitalize">{value}</span>
                                        <span className="text-gray-500">×</span>
                                    </button>
                                ))
                            )}
                            <button
                                onClick={handleClearAllFilters}
                                className="px-3 py-1 text-sm text-gray-500 hover:text-gray-900"
                            >
                                Clear all
                            </button>
                        </div>
                    )}

                    {/* Products Grid */}
                    {isLoading ? (
                        <div
                            className={cn(
                                "grid gap-4 md:gap-6",
                                viewMode === "grid"
                                    ? "grid-cols-2 lg:grid-cols-3"
                                    : "grid-cols-1"
                            )}
                        >
                            {[...Array(6)].map((_, i) => (
                                <ProductSkeleton key={i} />
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="text-6xl mb-4">🔍</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No products found
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Try adjusting your filters or search terms
                            </p>
                            <Button onClick={handleClearAllFilters}>Clear Filters</Button>
                        </div>
                    ) : (
                        <div
                            className={cn(
                                "grid gap-4 md:gap-6",
                                viewMode === "grid"
                                    ? "grid-cols-2 lg:grid-cols-3"
                                    : "grid-cols-1"
                            )}
                        >
                            {products.map((product) => (
                                <ProductCard key={product.id} {...product} />
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 mt-12">
                            <Button
                                variant="outline"
                                disabled={pagination.page === 1}
                                onClick={() =>
                                    setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                                }
                            >
                                Previous
                            </Button>

                            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                                const pageNum = i + 1;
                                return (
                                    <Button
                                        key={pageNum}
                                        variant={pagination.page === pageNum ? "default" : "outline"}
                                        onClick={() =>
                                            setPagination((prev) => ({ ...prev, page: pageNum }))
                                        }
                                    >
                                        {pageNum}
                                    </Button>
                                );
                            })}

                            {pagination.totalPages > 5 && (
                                <span className="px-2 text-gray-500">...</span>
                            )}

                            <Button
                                variant="outline"
                                disabled={pagination.page === pagination.totalPages}
                                onClick={() =>
                                    setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                                }
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
