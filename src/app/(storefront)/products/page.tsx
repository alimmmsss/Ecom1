import { Suspense } from "react";
import { ProductGrid } from "@/components/storefront/ProductGrid";

export const metadata = {
    title: "Shop All Products | Fashion Store",
    description: "Browse our complete collection of fashion items for men, women, and kids.",
};

export default function ProductsPage() {
    return (
        <Suspense fallback={<ProductsLoadingSkeleton />}>
            <ProductGrid title="All Products" />
        </Suspense>
    );
}

function ProductsLoadingSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <div className="h-10 w-48 bg-gray-200 rounded animate-pulse" />
                <div className="mt-2 h-5 w-32 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="space-y-3">
                        <div className="aspect-[3/4] bg-gray-200 rounded-xl animate-pulse" />
                        <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                        <div className="h-5 w-full bg-gray-200 rounded animate-pulse" />
                        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                    </div>
                ))}
            </div>
        </div>
    );
}
