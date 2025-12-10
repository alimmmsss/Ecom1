import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products, variants, categories } from "@/lib/db/schema";
import { eq, and, gte, lte, ilike, desc, asc, sql } from "drizzle-orm";
import { createProductSchema, productQuerySchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

// ============================================
// GET ALL PRODUCTS (with filtering & pagination)
// ============================================

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const queryParams = Object.fromEntries(searchParams.entries());

        // Validate query parameters
        const validatedParams = productQuerySchema.safeParse(queryParams);
        if (!validatedParams.success) {
            return NextResponse.json(
                { error: "Invalid query parameters", details: validatedParams.error.flatten() },
                { status: 400 }
            );
        }

        const {
            page,
            limit,
            category,
            minPrice,
            maxPrice,
            sort,
            search,
            featured,
            newArrivals,
            bestSellers,
        } = validatedParams.data;

        const offset = (page - 1) * limit;

        // Build conditions array
        const conditions = [eq(products.isActive, true)];

        if (category) {
            const categoryRecord = await db.query.categories.findFirst({
                where: eq(categories.slug, category),
            });
            if (categoryRecord) {
                conditions.push(eq(products.categoryId, categoryRecord.id));
            }
        }

        if (minPrice !== undefined) {
            conditions.push(gte(products.basePrice, minPrice.toString()));
        }

        if (maxPrice !== undefined) {
            conditions.push(lte(products.basePrice, maxPrice.toString()));
        }

        if (search) {
            conditions.push(ilike(products.name, `%${search}%`));
        }

        if (featured) {
            conditions.push(eq(products.isFeatured, true));
        }

        if (newArrivals) {
            conditions.push(eq(products.isNewArrival, true));
        }

        if (bestSellers) {
            conditions.push(eq(products.isBestSeller, true));
        }

        // Determine sort order
        let orderBy;
        switch (sort) {
            case "price-asc":
                orderBy = asc(products.basePrice);
                break;
            case "price-desc":
                orderBy = desc(products.basePrice);
                break;
            case "name":
                orderBy = asc(products.name);
                break;
            case "newest":
            default:
                orderBy = desc(products.createdAt);
        }

        // Execute query with relations
        const productsData = await db.query.products.findMany({
            where: and(...conditions),
            with: {
                category: true,
                variants: true,
            },
            limit,
            offset,
            orderBy: () => orderBy,
        });

        // Get total count for pagination
        const countResult = await db
            .select({ count: sql<number>`count(*)` })
            .from(products)
            .where(and(...conditions));

        const total = Number(countResult[0]?.count || 0);
        const totalPages = Math.ceil(total / limit);

        return NextResponse.json({
            products: productsData,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        });
    } catch (error) {
        console.error("Error fetching products:", error);
        return NextResponse.json(
            { error: "Failed to fetch products" },
            { status: 500 }
        );
    }
}

// ============================================
// CREATE NEW PRODUCT (Admin Only)
// ============================================

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // TODO: Add admin authentication check here
        // const session = await auth();
        // if (!session?.user || session.user.role !== "admin") {
        //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        // }

        const { name, description, basePrice, discountPrice, categoryId, images, isActive, isFeatured, isNewArrival, isBestSeller, variants: productVariants } = body;

        if (!name || !basePrice) {
            return NextResponse.json(
                { error: "Name and base price are required" },
                { status: 400 }
            );
        }

        // Generate slug
        const slug = slugify(name);

        // Check if slug already exists
        const existingProduct = await db.query.products.findFirst({
            where: eq(products.slug, slug),
        });

        const finalSlug = existingProduct
            ? `${slug}-${Date.now().toString(36)}`
            : slug;

        // Create product
        const [newProduct] = await db
            .insert(products)
            .values({
                name,
                slug: finalSlug,
                description: description || null,
                basePrice: basePrice.toString(),
                discountPrice: discountPrice ? discountPrice.toString() : null,
                categoryId: categoryId || null,
                images: images || [],
                isActive: isActive ?? true,
                isFeatured: isFeatured ?? false,
                isNewArrival: isNewArrival ?? false,
                isBestSeller: isBestSeller ?? false,
            })
            .returning();

        // Create variants if provided
        if (productVariants && Array.isArray(productVariants) && productVariants.length > 0) {
            const variantData = productVariants.map((v: { size: string; color: string; colorHex?: string; stockCount?: number; priceModifier?: string }) => ({
                productId: newProduct.id,
                size: v.size,
                color: v.color,
                colorHex: v.colorHex || null,
                stockCount: v.stockCount || 0,
                priceModifier: v.priceModifier || "0",
            }));

            await db.insert(variants).values(variantData);
        }

        // Fetch the complete product with variants
        const completeProduct = await db.query.products.findFirst({
            where: eq(products.id, newProduct.id),
            with: {
                variants: true,
                category: true,
            },
        });

        return NextResponse.json(
            { message: "Product created successfully", product: completeProduct },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating product:", error);
        return NextResponse.json(
            { error: "Failed to create product" },
            { status: 500 }
        );
    }
}
