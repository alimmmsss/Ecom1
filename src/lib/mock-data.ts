// Mock product data for demonstration
// This will be replaced with database data once connected

export interface MockProduct {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    discountPrice?: string | null;
    images: string[];
    category: { name: string; slug: string };
    variants: { id: string; size: string; color: string; colorHex: string; stockCount: number }[];
    isNewArrival?: boolean;
    isBestSeller?: boolean;
    isFeatured?: boolean;
    description?: string;
}

export const mockProducts: MockProduct[] = [
    // MEN'S PRODUCTS
    {
        id: "m1",
        name: "Classic Cotton T-Shirt",
        slug: "classic-cotton-tshirt",
        basePrice: "29.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80"],
        category: { name: "Men", slug: "men" },
        variants: [
            { id: "v1", size: "S", color: "White", colorHex: "#ffffff", stockCount: 10 },
            { id: "v2", size: "M", color: "White", colorHex: "#ffffff", stockCount: 15 },
            { id: "v3", size: "L", color: "Black", colorHex: "#000000", stockCount: 8 },
        ],
        isNewArrival: true,
        description: "Premium cotton t-shirt with a comfortable fit",
    },
    {
        id: "m2",
        name: "Denim Jacket",
        slug: "denim-jacket",
        basePrice: "89.99",
        discountPrice: "69.99",
        images: ["https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80"],
        category: { name: "Men", slug: "men" },
        variants: [
            { id: "v4", size: "M", color: "Blue", colorHex: "#1e40af", stockCount: 7 },
            { id: "v5", size: "L", color: "Blue", colorHex: "#1e40af", stockCount: 4 },
        ],
        isNewArrival: true,
        isBestSeller: true,
    },
    {
        id: "m3",
        name: "Casual Chino Pants",
        slug: "casual-chino-pants",
        basePrice: "59.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80"],
        category: { name: "Men", slug: "men" },
        variants: [
            { id: "v6", size: "30", color: "Khaki", colorHex: "#c4a35a", stockCount: 14 },
            { id: "v7", size: "32", color: "Khaki", colorHex: "#c4a35a", stockCount: 20 },
        ],
        isBestSeller: true,
    },
    {
        id: "m4",
        name: "Slim Fit Dress Shirt",
        slug: "slim-fit-dress-shirt",
        basePrice: "49.99",
        discountPrice: "39.99",
        images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80"],
        category: { name: "Men", slug: "men" },
        variants: [
            { id: "v8", size: "M", color: "White", colorHex: "#ffffff", stockCount: 12 },
            { id: "v9", size: "L", color: "Blue", colorHex: "#3b82f6", stockCount: 8 },
        ],
    },
    {
        id: "m5",
        name: "Premium Leather Belt",
        slug: "premium-leather-belt",
        basePrice: "49.99",
        discountPrice: "39.99",
        images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"],
        category: { name: "Men", slug: "men" },
        variants: [
            { id: "v10", size: "M", color: "Brown", colorHex: "#8b4513", stockCount: 25 },
            { id: "v11", size: "L", color: "Black", colorHex: "#000000", stockCount: 18 },
        ],
        isBestSeller: true,
    },
    {
        id: "m6",
        name: "Athletic Sneakers",
        slug: "athletic-sneakers-men",
        basePrice: "79.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"],
        category: { name: "Men", slug: "men" },
        variants: [
            { id: "v12", size: "42", color: "Red", colorHex: "#ef4444", stockCount: 10 },
            { id: "v13", size: "43", color: "Black", colorHex: "#000000", stockCount: 15 },
        ],
        isNewArrival: true,
    },

    // WOMEN'S PRODUCTS
    {
        id: "w1",
        name: "Floral Summer Dress",
        slug: "floral-summer-dress",
        basePrice: "79.99",
        discountPrice: "59.99",
        images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80"],
        category: { name: "Women", slug: "women" },
        variants: [
            { id: "v14", size: "S", color: "Floral", colorHex: "#f472b6", stockCount: 5 },
            { id: "v15", size: "M", color: "Floral", colorHex: "#f472b6", stockCount: 12 },
        ],
        isNewArrival: true,
    },
    {
        id: "w2",
        name: "Elegant Silk Blouse",
        slug: "elegant-silk-blouse",
        basePrice: "69.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600&q=80"],
        category: { name: "Women", slug: "women" },
        variants: [
            { id: "v16", size: "S", color: "Cream", colorHex: "#fffdd0", stockCount: 8 },
            { id: "v17", size: "M", color: "Cream", colorHex: "#fffdd0", stockCount: 12 },
        ],
        isBestSeller: true,
    },
    {
        id: "w3",
        name: "High-Waist Jeans",
        slug: "high-waist-jeans",
        basePrice: "69.99",
        discountPrice: "54.99",
        images: ["https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&q=80"],
        category: { name: "Women", slug: "women" },
        variants: [
            { id: "v18", size: "26", color: "Blue", colorHex: "#1e40af", stockCount: 10 },
            { id: "v19", size: "28", color: "Blue", colorHex: "#1e40af", stockCount: 15 },
        ],
        isNewArrival: true,
        isBestSeller: true,
    },
    {
        id: "w4",
        name: "Cashmere Sweater",
        slug: "cashmere-sweater",
        basePrice: "129.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80"],
        category: { name: "Women", slug: "women" },
        variants: [
            { id: "v20", size: "S", color: "Beige", colorHex: "#d4a574", stockCount: 6 },
            { id: "v21", size: "M", color: "Gray", colorHex: "#6b7280", stockCount: 10 },
        ],
        isFeatured: true,
    },
    {
        id: "w5",
        name: "Leather Handbag",
        slug: "leather-handbag",
        basePrice: "149.99",
        discountPrice: "119.99",
        images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80"],
        category: { name: "Women", slug: "women" },
        variants: [
            { id: "v22", size: "One Size", color: "Brown", colorHex: "#8b4513", stockCount: 8 },
            { id: "v23", size: "One Size", color: "Black", colorHex: "#000000", stockCount: 12 },
        ],
        isBestSeller: true,
    },
    {
        id: "w6",
        name: "Ballet Flats",
        slug: "ballet-flats",
        basePrice: "59.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80"],
        category: { name: "Women", slug: "women" },
        variants: [
            { id: "v24", size: "37", color: "Nude", colorHex: "#e8beac", stockCount: 10 },
            { id: "v25", size: "38", color: "Black", colorHex: "#000000", stockCount: 14 },
        ],
    },

    // KIDS' PRODUCTS
    {
        id: "k1",
        name: "Kids Colorful Hoodie",
        slug: "kids-colorful-hoodie",
        basePrice: "39.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80"],
        category: { name: "Kids", slug: "kids" },
        variants: [
            { id: "v26", size: "4-5Y", color: "Rainbow", colorHex: "#f59e0b", stockCount: 20 },
            { id: "v27", size: "6-7Y", color: "Rainbow", colorHex: "#f59e0b", stockCount: 15 },
        ],
        isNewArrival: true,
    },
    {
        id: "k2",
        name: "Kids Sports Sneakers",
        slug: "kids-sports-sneakers",
        basePrice: "44.99",
        discountPrice: "34.99",
        images: ["https://images.unsplash.com/photo-1555274175-6cbf6f3b137b?w=600&q=80"],
        category: { name: "Kids", slug: "kids" },
        variants: [
            { id: "v28", size: "28", color: "Blue", colorHex: "#3b82f6", stockCount: 10 },
            { id: "v29", size: "30", color: "Pink", colorHex: "#ec4899", stockCount: 8 },
        ],
        isBestSeller: true,
    },
    {
        id: "k3",
        name: "Cute Denim Overalls",
        slug: "cute-denim-overalls",
        basePrice: "49.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&q=80"],
        category: { name: "Kids", slug: "kids" },
        variants: [
            { id: "v30", size: "3-4Y", color: "Blue", colorHex: "#1e40af", stockCount: 12 },
            { id: "v31", size: "5-6Y", color: "Blue", colorHex: "#1e40af", stockCount: 10 },
        ],
        isNewArrival: true,
    },
    {
        id: "k4",
        name: "Kids Printed T-Shirt",
        slug: "kids-printed-tshirt",
        basePrice: "24.99",
        discountPrice: "19.99",
        images: ["https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=600&q=80"],
        category: { name: "Kids", slug: "kids" },
        variants: [
            { id: "v32", size: "4-5Y", color: "White", colorHex: "#ffffff", stockCount: 25 },
            { id: "v33", size: "6-7Y", color: "Yellow", colorHex: "#fbbf24", stockCount: 18 },
        ],
    },
    {
        id: "k5",
        name: "Warm Winter Jacket",
        slug: "kids-winter-jacket",
        basePrice: "79.99",
        discountPrice: "59.99",
        images: ["https://images.unsplash.com/photo-1445796886651-d31a2c15f3c9?w=600&q=80"],
        category: { name: "Kids", slug: "kids" },
        variants: [
            { id: "v34", size: "4-5Y", color: "Navy", colorHex: "#1e3a5f", stockCount: 8 },
            { id: "v35", size: "6-7Y", color: "Red", colorHex: "#dc2626", stockCount: 6 },
        ],
        isBestSeller: true,
    },
    {
        id: "k6",
        name: "Unicorn Backpack",
        slug: "unicorn-backpack",
        basePrice: "34.99",
        discountPrice: null,
        images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"],
        category: { name: "Kids", slug: "kids" },
        variants: [
            { id: "v36", size: "One Size", color: "Pink", colorHex: "#ec4899", stockCount: 15 },
            { id: "v37", size: "One Size", color: "Purple", colorHex: "#a855f7", stockCount: 12 },
        ],
        isNewArrival: true,
    },
];

// Helper functions to filter products
export function getProductsByCategory(category: string): MockProduct[] {
    return mockProducts.filter(
        (p) => p.category.slug.toLowerCase() === category.toLowerCase()
    );
}

export function getNewArrivals(): MockProduct[] {
    return mockProducts.filter((p) => p.isNewArrival);
}

export function getBestSellers(): MockProduct[] {
    return mockProducts.filter((p) => p.isBestSeller);
}

export function getSaleProducts(): MockProduct[] {
    return mockProducts.filter((p) => p.discountPrice);
}

export function getProductBySlug(slug: string): MockProduct | undefined {
    return mockProducts.find((p) => p.slug === slug);
}

export function filterProducts(options: {
    category?: string;
    newArrivals?: boolean;
    bestSellers?: boolean;
    sale?: boolean;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
}): MockProduct[] {
    let filtered = [...mockProducts];

    if (options.category) {
        filtered = filtered.filter(
            (p) => p.category.slug.toLowerCase() === options.category!.toLowerCase()
        );
    }

    if (options.newArrivals) {
        filtered = filtered.filter((p) => p.isNewArrival);
    }

    if (options.bestSellers) {
        filtered = filtered.filter((p) => p.isBestSeller);
    }

    if (options.sale) {
        filtered = filtered.filter((p) => p.discountPrice);
    }

    if (options.search) {
        const searchLower = options.search.toLowerCase();
        filtered = filtered.filter(
            (p) =>
                p.name.toLowerCase().includes(searchLower) ||
                p.category.name.toLowerCase().includes(searchLower)
        );
    }

    if (options.minPrice !== undefined) {
        filtered = filtered.filter((p) => {
            const price = parseFloat(p.discountPrice || p.basePrice);
            return price >= options.minPrice!;
        });
    }

    if (options.maxPrice !== undefined) {
        filtered = filtered.filter((p) => {
            const price = parseFloat(p.discountPrice || p.basePrice);
            return price <= options.maxPrice!;
        });
    }

    // Sort
    if (options.sort) {
        switch (options.sort) {
            case "price-asc":
                filtered.sort((a, b) => {
                    const priceA = parseFloat(a.discountPrice || a.basePrice);
                    const priceB = parseFloat(b.discountPrice || b.basePrice);
                    return priceA - priceB;
                });
                break;
            case "price-desc":
                filtered.sort((a, b) => {
                    const priceA = parseFloat(a.discountPrice || a.basePrice);
                    const priceB = parseFloat(b.discountPrice || b.basePrice);
                    return priceB - priceA;
                });
                break;
            case "name":
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                // newest first (reverse order)
                filtered.reverse();
        }
    }

    return filtered;
}
