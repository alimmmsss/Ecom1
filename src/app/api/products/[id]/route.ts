import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products, variants } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { updateProductSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// ============================================
// GET SINGLE PRODUCT
// ============================================

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        // Try to find by ID first, then by slug
        let product = await db.query.products.findFirst({
            where: eq(products.id, id),
            with: {
                category: true,
                variants: true,
            },
        });

        // If not found by ID, try slug
        if (!product) {
            product = await db.query.products.findFirst({
                where: eq(products.slug, id),
                with: {
                    category: true,
                    variants: true,
                },
            });
        }

        if (!product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        // Get related products from same category
        let relatedProducts: Array<{ id: string; name: string; slug: string; basePrice: string; images: string[] | null; variants: Array<{ id: string; size: string; color: string; stockCount: number }> }> = [];
        if (product.categoryId) {
            const related = await db.query.products.findMany({
                where: eq(products.categoryId, product.categoryId),
                with: {
                    variants: true,
                },
                limit: 4,
            });
            // Filter out the current product
            relatedProducts = related.filter((p) => p.id !== product!.id).map(p => ({
                id: p.id,
                name: p.name,
                slug: p.slug,
                basePrice: p.basePrice,
                images: p.images,
                variants: p.variants,
            }));
        }

        return NextResponse.json({ product, relatedProducts });
    } catch (error) {
        console.error("Error fetching product:", error);
        return NextResponse.json(
            { error: "Failed to fetch product" },
            { status: 500 }
        );
    }
}

// ============================================
// UPDATE PRODUCT (Admin Only)
// ============================================

export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();

        // TODO: Add admin authentication check here

        const { name, description, basePrice, discountPrice, categoryId, images, isActive, isFeatured, isNewArrival, isBestSeller, variants: productVariants } = body;

        // Check if product exists
        const existingProduct = await db.query.products.findFirst({
            where: eq(products.id, id),
        });

        if (!existingProduct) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        // Prepare update data
        const updateData: Record<string, unknown> = {
            updatedAt: new Date(),
        };

        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description || null;
        if (basePrice !== undefined) updateData.basePrice = basePrice.toString();
        if (discountPrice !== undefined) updateData.discountPrice = discountPrice ? discountPrice.toString() : null;
        if (categoryId !== undefined) updateData.categoryId = categoryId || null;
        if (images !== undefined) updateData.images = images;
        if (isActive !== undefined) updateData.isActive = isActive;
        if (isFeatured !== undefined) updateData.isFeatured = isFeatured;
        if (isNewArrival !== undefined) updateData.isNewArrival = isNewArrival;
        if (isBestSeller !== undefined) updateData.isBestSeller = isBestSeller;

        // Update slug if name changed
        if (name && name !== existingProduct.name) {
            updateData.slug = slugify(name);
        }

        await db
            .update(products)
            .set(updateData)
            .where(eq(products.id, id));

        // Update variants if provided
        if (productVariants && Array.isArray(productVariants)) {
            // Delete existing variants
            await db.delete(variants).where(eq(variants.productId, id));

            // Create new variants
            if (productVariants.length > 0) {
                const variantData = productVariants.map((v: { size: string; color: string; colorHex?: string; stockCount?: number; priceModifier?: string }) => ({
                    productId: id,
                    size: v.size,
                    color: v.color,
                    colorHex: v.colorHex || null,
                    stockCount: v.stockCount || 0,
                    priceModifier: v.priceModifier || "0",
                }));

                await db.insert(variants).values(variantData);
            }
        }

        // Fetch updated product with variants
        const updatedProduct = await db.query.products.findFirst({
            where: eq(products.id, id),
            with: {
                variants: true,
                category: true,
            },
        });

        return NextResponse.json({
            message: "Product updated successfully",
            product: updatedProduct,
        });
    } catch (error) {
        console.error("Error updating product:", error);
        return NextResponse.json(
            { error: "Failed to update product" },
            { status: 500 }
        );
    }
}

// ============================================
// DELETE PRODUCT (Admin Only)
// ============================================

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        // TODO: Add admin authentication check here

        // Check if product exists
        const existingProduct = await db.query.products.findFirst({
            where: eq(products.id, id),
        });

        if (!existingProduct) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        // Delete variants first (should cascade, but being explicit)
        await db.delete(variants).where(eq(variants.productId, id));

        // Delete product
        await db.delete(products).where(eq(products.id, id));

        return NextResponse.json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error("Error deleting product:", error);
        return NextResponse.json(
            { error: "Failed to delete product" },
            { status: 500 }
        );
    }
}
