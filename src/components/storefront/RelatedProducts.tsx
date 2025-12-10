import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/storefront/ProductCard";

interface Product {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    discountPrice?: string | null;
    images: string[];
    variants: { id: string; size: string; color: string; stockCount: number }[];
}

interface RelatedProductsProps {
    products: Product[];
    title?: string;
}

export function RelatedProducts({
    products,
    title = "You May Also Like",
}: RelatedProductsProps) {
    if (!products || products.length === 0) return null;

    return (
        <section className="py-16 border-t">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold">{title}</h2>
                    <Link
                        href="/products"
                        className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        View All <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.slice(0, 4).map((product) => (
                        <ProductCard
                            key={product.id}
                            id={product.id}
                            name={product.name}
                            slug={product.slug}
                            basePrice={product.basePrice}
                            discountPrice={product.discountPrice}
                            images={product.images || []}
                            variants={product.variants}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
