import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Heart, Share2, Truck, RefreshCw, Shield } from "lucide-react";
import { db } from "@/lib/db";
import { products, variants } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { formatPrice, getDiscountPercentage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ImageGallery } from "@/components/storefront/ImageGallery";
import { VariantSelector } from "@/components/storefront/VariantSelector";
import { RelatedProducts } from "@/components/storefront/RelatedProducts";

interface ProductPageProps {
    params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
    const product = await db.query.products.findFirst({
        where: eq(products.slug, slug),
        with: {
            category: true,
            variants: true,
        },
    });

    if (!product) return null;

    // Get related products
    let relatedProducts: Array<{
        id: string;
        name: string;
        slug: string;
        basePrice: string;
        discountPrice: string | null;
        images: string[] | null;
        variants: Array<{ id: string; size: string; color: string; stockCount: number }>;
    }> = [];

    if (product.categoryId) {
        const related = await db.query.products.findMany({
            where: eq(products.categoryId, product.categoryId),
            with: { variants: true },
            limit: 5,
        });
        relatedProducts = related
            .filter((p) => p.id !== product.id)
            .slice(0, 4)
            .map((p) => ({
                id: p.id,
                name: p.name,
                slug: p.slug,
                basePrice: p.basePrice,
                discountPrice: p.discountPrice,
                images: p.images,
                variants: p.variants,
            }));
    }

    return { product, relatedProducts };
}

export async function generateMetadata({ params }: ProductPageProps) {
    const { slug } = await params;
    const data = await getProduct(slug);

    if (!data) {
        return { title: "Product Not Found" };
    }

    return {
        title: `${data.product.name} | Fashion Store`,
        description: data.product.description || `Shop ${data.product.name} at Fashion Store`,
    };
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { slug } = await params;
    const data = await getProduct(slug);

    if (!data) {
        notFound();
    }

    const { product, relatedProducts } = data;

    const price = parseFloat(product.basePrice);
    const salePrice = product.discountPrice ? parseFloat(product.discountPrice) : null;
    const discount = salePrice ? getDiscountPercentage(price, salePrice) : 0;
    const images = product.images || [];

    return (
        <div>
            {/* Breadcrumb */}
            <div className="bg-gray-50 py-4">
                <div className="container mx-auto px-4">
                    <nav className="flex items-center gap-2 text-sm text-gray-600">
                        <Link href="/" className="hover:text-gray-900">
                            Home
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        {product.category && (
                            <>
                                <Link
                                    href={`/${product.category.slug}`}
                                    className="hover:text-gray-900"
                                >
                                    {product.category.name}
                                </Link>
                                <ChevronRight className="w-4 h-4" />
                            </>
                        )}
                        <span className="text-gray-900 font-medium truncate max-w-[200px]">
                            {product.name}
                        </span>
                    </nav>
                </div>
            </div>

            {/* Product Content */}
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left: Image Gallery */}
                    <ImageGallery images={images} productName={product.name} />

                    {/* Right: Product Info */}
                    <div className="space-y-6">
                        {/* Badges */}
                        <div className="flex gap-2">
                            {product.isNewArrival && (
                                <Badge className="bg-emerald-500">New Arrival</Badge>
                            )}
                            {product.isBestSeller && (
                                <Badge className="bg-amber-500">Best Seller</Badge>
                            )}
                            {discount > 0 && (
                                <Badge className="bg-red-500">-{discount}% OFF</Badge>
                            )}
                        </div>

                        {/* Title */}
                        <div>
                            {product.category && (
                                <Link
                                    href={`/${product.category.slug}`}
                                    className="text-sm text-gray-500 hover:text-gray-700 uppercase tracking-wide"
                                >
                                    {product.category.name}
                                </Link>
                            )}
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-1">
                                {product.name}
                            </h1>
                        </div>

                        {/* Price */}
                        <div className="flex items-baseline gap-3">
                            {salePrice ? (
                                <>
                                    <span className="text-3xl font-bold text-red-600">
                                        {formatPrice(salePrice)}
                                    </span>
                                    <span className="text-xl text-gray-400 line-through">
                                        {formatPrice(price)}
                                    </span>
                                    <Badge variant="outline" className="text-red-600 border-red-200">
                                        Save {formatPrice(price - salePrice)}
                                    </Badge>
                                </>
                            ) : (
                                <span className="text-3xl font-bold text-gray-900">
                                    {formatPrice(price)}
                                </span>
                            )}
                        </div>

                        <Separator />

                        {/* Variant Selector */}
                        <VariantSelector
                            productId={product.id}
                            productName={product.name}
                            productImage={images[0] || "/images/placeholder-product.jpg"}
                            basePrice={salePrice || price}
                            variants={product.variants}
                        />

                        {/* Wishlist & Share */}
                        <div className="flex gap-4">
                            <Button variant="outline" className="flex-1">
                                <Heart className="w-4 h-4 mr-2" />
                                Add to Wishlist
                            </Button>
                            <Button variant="outline" size="icon">
                                <Share2 className="w-4 h-4" />
                            </Button>
                        </div>

                        <Separator />

                        {/* Features */}
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <Truck className="w-6 h-6 text-gray-600 flex-shrink-0" />
                                <div>
                                    <h4 className="font-medium text-gray-900">Free Shipping</h4>
                                    <p className="text-sm text-gray-600">
                                        On orders over $100. Delivery in 3-5 business days.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <RefreshCw className="w-6 h-6 text-gray-600 flex-shrink-0" />
                                <div>
                                    <h4 className="font-medium text-gray-900">Easy Returns</h4>
                                    <p className="text-sm text-gray-600">
                                        30-day return policy. Free returns on all orders.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <Shield className="w-6 h-6 text-gray-600 flex-shrink-0" />
                                <div>
                                    <h4 className="font-medium text-gray-900">Secure Payment</h4>
                                    <p className="text-sm text-gray-600">
                                        Your payment information is processed securely.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Description */}
                        {product.description && (
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
                                <div
                                    className="text-gray-600 prose prose-sm max-w-none"
                                    dangerouslySetInnerHTML={{ __html: product.description }}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Related Products */}
            <RelatedProducts
                products={relatedProducts.map(p => ({
                    ...p,
                    images: p.images || []
                }))}
            />
        </div>
    );
}
