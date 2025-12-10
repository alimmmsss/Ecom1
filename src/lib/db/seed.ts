import { db } from "./index";
import {
    users,
    categories,
    products,
    variants,
} from "./schema";
import { hash } from "bcryptjs";

async function seed() {
    console.log("🌱 Starting database seed...");

    try {
        // Create admin user
        const hashedPassword = await hash("admin123", 12);
        const [adminUser] = await db
            .insert(users)
            .values({
                name: "Admin User",
                email: "admin@fashionstore.com",
                password: hashedPassword,
                role: "admin",
                authProvider: "credentials",
            })
            .onConflictDoNothing()
            .returning();
        console.log("✓ Admin user created");

        // Create categories
        const [menCategory] = await db
            .insert(categories)
            .values({ name: "Men", slug: "men", description: "Men's fashion collection" })
            .onConflictDoNothing()
            .returning();

        const [womenCategory] = await db
            .insert(categories)
            .values({ name: "Women", slug: "women", description: "Women's fashion collection" })
            .onConflictDoNothing()
            .returning();

        const [kidsCategory] = await db
            .insert(categories)
            .values({ name: "Kids", slug: "kids", description: "Kids' fashion collection" })
            .onConflictDoNothing()
            .returning();

        console.log("✓ Categories created");

        // Create products
        const productData = [
            {
                name: "Classic Cotton T-Shirt",
                slug: "classic-cotton-tshirt",
                description: "A timeless essential made from 100% organic cotton. Comfortable, breathable, and perfect for everyday wear.",
                basePrice: "29.99",
                categoryId: menCategory?.id,
                images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80"],
                isActive: true,
                isNewArrival: true,
            },
            {
                name: "Floral Summer Dress",
                slug: "floral-summer-dress",
                description: "A beautiful floral print dress perfect for summer days. Lightweight fabric with a flattering silhouette.",
                basePrice: "79.99",
                discountPrice: "59.99",
                categoryId: womenCategory?.id,
                images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80"],
                isActive: true,
                isNewArrival: true,
            },
            {
                name: "Denim Jacket",
                slug: "denim-jacket",
                description: "Classic denim jacket with a modern fit. Perfect for layering in any season.",
                basePrice: "89.99",
                categoryId: menCategory?.id,
                images: ["https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80"],
                isActive: true,
                isNewArrival: true,
            },
            {
                name: "Kids Colorful Hoodie",
                slug: "kids-colorful-hoodie",
                description: "A fun and cozy hoodie for kids. Made with soft, durable fabric perfect for playtime.",
                basePrice: "39.99",
                categoryId: kidsCategory?.id,
                images: ["https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80"],
                isActive: true,
                isNewArrival: true,
            },
            {
                name: "Premium Leather Belt",
                slug: "premium-leather-belt",
                description: "Handcrafted genuine leather belt. A timeless accessory for any wardrobe.",
                basePrice: "49.99",
                discountPrice: "39.99",
                categoryId: menCategory?.id,
                images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"],
                isActive: true,
                isBestSeller: true,
            },
            {
                name: "Elegant Silk Blouse",
                slug: "elegant-silk-blouse",
                description: "A luxurious silk blouse that transitions seamlessly from office to evening.",
                basePrice: "69.99",
                categoryId: womenCategory?.id,
                images: ["https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600&q=80"],
                isActive: true,
                isBestSeller: true,
            },
        ];

        const createdProducts = [];
        for (const product of productData) {
            const [created] = await db
                .insert(products)
                .values(product)
                .onConflictDoNothing()
                .returning();
            if (created) createdProducts.push(created);
        }
        console.log(`✓ ${createdProducts.length} products created`);

        // Create variants for each product
        const variantData = [
            // Classic Cotton T-Shirt variants
            { productId: createdProducts[0]?.id, size: "S", color: "White", colorHex: "#FFFFFF", stockCount: 10 },
            { productId: createdProducts[0]?.id, size: "M", color: "White", colorHex: "#FFFFFF", stockCount: 15 },
            { productId: createdProducts[0]?.id, size: "L", color: "White", colorHex: "#FFFFFF", stockCount: 8 },
            { productId: createdProducts[0]?.id, size: "XL", color: "White", colorHex: "#FFFFFF", stockCount: 5 },
            { productId: createdProducts[0]?.id, size: "S", color: "Black", colorHex: "#000000", stockCount: 12 },
            { productId: createdProducts[0]?.id, size: "M", color: "Black", colorHex: "#000000", stockCount: 18 },

            // Floral Summer Dress variants
            { productId: createdProducts[1]?.id, size: "S", color: "Floral", colorHex: "#FFB6C1", stockCount: 5 },
            { productId: createdProducts[1]?.id, size: "M", color: "Floral", colorHex: "#FFB6C1", stockCount: 12 },
            { productId: createdProducts[1]?.id, size: "L", color: "Floral", colorHex: "#FFB6C1", stockCount: 8 },

            // Denim Jacket variants
            { productId: createdProducts[2]?.id, size: "M", color: "Blue", colorHex: "#4169E1", stockCount: 7 },
            { productId: createdProducts[2]?.id, size: "L", color: "Blue", colorHex: "#4169E1", stockCount: 4 },
            { productId: createdProducts[2]?.id, size: "XL", color: "Blue", colorHex: "#4169E1", stockCount: 0 },

            // Kids Hoodie variants
            { productId: createdProducts[3]?.id, size: "4-5Y", color: "Rainbow", colorHex: "#FF6B6B", stockCount: 20 },
            { productId: createdProducts[3]?.id, size: "6-7Y", color: "Rainbow", colorHex: "#FF6B6B", stockCount: 15 },
            { productId: createdProducts[3]?.id, size: "8-9Y", color: "Rainbow", colorHex: "#FF6B6B", stockCount: 10 },

            // Leather Belt variants
            { productId: createdProducts[4]?.id, size: "M", color: "Brown", colorHex: "#8B4513", stockCount: 25 },
            { productId: createdProducts[4]?.id, size: "L", color: "Brown", colorHex: "#8B4513", stockCount: 18 },
            { productId: createdProducts[4]?.id, size: "M", color: "Black", colorHex: "#000000", stockCount: 20 },

            // Silk Blouse variants
            { productId: createdProducts[5]?.id, size: "S", color: "Cream", colorHex: "#FFFDD0", stockCount: 8 },
            { productId: createdProducts[5]?.id, size: "M", color: "Cream", colorHex: "#FFFDD0", stockCount: 12 },
            { productId: createdProducts[5]?.id, size: "L", color: "Cream", colorHex: "#FFFDD0", stockCount: 6 },
        ];

        for (const variant of variantData) {
            if (variant.productId) {
                await db.insert(variants).values(variant).onConflictDoNothing();
            }
        }
        console.log("✓ Variants created");

        console.log("\n✅ Database seeded successfully!");
    } catch (error) {
        console.error("❌ Error seeding database:", error);
        throw error;
    }
}

seed()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
