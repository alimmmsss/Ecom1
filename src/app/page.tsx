import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { HeroSlider } from "@/components/storefront/HeroSlider";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { products, categories as categoriesTable } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

// Disable caching for this page to always show fresh data
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Category images for display
const categoryImages: Record<string, string> = {
  men: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80",
  women: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600&q=80",
  kids: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=600&q=80",
};

async function getProducts() {
  try {
    // Fetch new arrivals
    const newArrivalsData = await db.query.products.findMany({
      where: eq(products.isActive, true),
      with: {
        category: true,
        variants: true,
      },
      orderBy: [desc(products.createdAt)],
      limit: 4,
    });

    // Fetch best sellers
    const bestSellersData = await db.query.products.findMany({
      where: eq(products.isActive, true),
      with: {
        category: true,
        variants: true,
      },
      orderBy: [desc(products.createdAt)],
      limit: 4,
    });

    // Fetch categories
    const categories = await db.query.categories.findMany();

    // Transform products for ProductCard compatibility
    const newArrivals = newArrivalsData.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      basePrice: p.basePrice,
      discountPrice: p.discountPrice,
      images: (p.images as string[]) || [],
      category: p.category,
      variants: p.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        colorHex: v.colorHex || undefined,
        stockCount: v.stockCount,
      })),
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      description: p.description || undefined,
    }));

    const bestSellers = bestSellersData.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      basePrice: p.basePrice,
      discountPrice: p.discountPrice,
      images: (p.images as string[]) || [],
      category: p.category,
      variants: p.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        colorHex: v.colorHex || undefined,
        stockCount: v.stockCount,
      })),
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      description: p.description || undefined,
    }));

    return { newArrivals, bestSellers, categories };
  } catch (error) {
    console.error("Error fetching products:", error);
    return { newArrivals: [], bestSellers: [], categories: [] };
  }
}

export default async function HomePage() {
  const { newArrivals, bestSellers, categories } = await getProducts();

  // Map categories with images
  const categoriesWithImages = categories.map((cat) => ({
    ...cat,
    image: categoryImages[cat.slug] || categoryImages.men,
  }));

  return (
    <StorefrontLayout>
      {/* Hero Slider */}
      <HeroSlider />

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Shop by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore our curated collections for every member of the family
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categoriesWithImages.length > 0 ? (
              categoriesWithImages.map((category) => (
                <Link
                  key={category.slug}
                  href={`/products?category=${category.slug}`}
                  className="group relative h-96 rounded-2xl overflow-hidden"
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {category.name}
                    </h3>
                    <span className="inline-flex items-center text-white/80 group-hover:text-white transition-colors">
                      Shop Now <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              // Fallback categories if none in database
              ["Men", "Women", "Kids"].map((name) => (
                <Link
                  key={name.toLowerCase()}
                  href={`/products?category=${name.toLowerCase()}`}
                  className="group relative h-96 rounded-2xl overflow-hidden"
                >
                  <img
                    src={categoryImages[name.toLowerCase()]}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-2xl font-bold text-white mb-2">{name}</h3>
                    <span className="inline-flex items-center text-white/80 group-hover:text-white transition-colors">
                      Shop Now <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">New Arrivals</h2>
              <p className="text-gray-600">Fresh styles just dropped</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products?newArrivals=true">
                View All <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </div>
          {newArrivals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No products yet. Add some in the admin dashboard!</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link href="/admin/products/new">Add Product</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-lg text-center md:text-left">
              <span className="text-amber-400 font-medium uppercase tracking-wide">
                Limited Time Offer
              </span>
              <h2 className="text-4xl md:text-5xl font-bold mt-2 mb-4">
                Up to 50% Off
              </h2>
              <p className="text-gray-400 mb-6">
                Don't miss out on our biggest sale of the season. Shop now and save on your favorite styles.
              </p>
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100" asChild>
                <Link href="/products?sale=true">Shop the Sale</Link>
              </Button>
            </div>
            <div className="relative">
              <div className="text-8xl md:text-9xl font-bold opacity-10">50%</div>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Best Sellers</h2>
              <p className="text-gray-600">Our most loved pieces</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/products?bestSellers=true">
                View All <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </div>
          {bestSellers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No products yet. Add some in the admin dashboard!</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Free Shipping</h3>
              <p className="text-gray-600 text-sm">On orders over $100</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Easy Returns</h3>
              <p className="text-gray-600 text-sm">30-day return policy</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Secure Payment</h3>
              <p className="text-gray-600 text-sm">100% secure checkout</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">24/7 Support</h3>
              <p className="text-gray-600 text-sm">Dedicated support team</p>
            </div>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
