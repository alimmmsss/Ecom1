import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";

// Default categories to seed
const defaultCategories = [
    { name: "Men", slug: "men", description: "Men's fashion collection" },
    { name: "Women", slug: "women", description: "Women's fashion collection" },
    { name: "Kids", slug: "kids", description: "Kids' fashion collection" },
];

// ============================================
// GET ALL CATEGORIES
// ============================================

export async function GET() {
    try {
        let allCategories = await db.query.categories.findMany({
            orderBy: (categories, { asc }) => [asc(categories.name)],
        });

        // If no categories exist, create the default ones
        if (allCategories.length === 0) {
            console.log("No categories found, seeding default categories...");
            for (const cat of defaultCategories) {
                await db
                    .insert(categories)
                    .values(cat)
                    .onConflictDoNothing();
            }
            // Fetch again after seeding
            allCategories = await db.query.categories.findMany({
                orderBy: (categories, { asc }) => [asc(categories.name)],
            });
            console.log("Default categories created:", allCategories.length);
        }

        return NextResponse.json({ categories: allCategories });
    } catch (error) {
        console.error("Error fetching categories:", error);
        return NextResponse.json(
            { error: "Failed to fetch categories" },
            { status: 500 }
        );
    }
}

// ============================================
// CREATE CATEGORY (Admin Only)
// ============================================

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // TODO: Add admin authentication check

        const { name, description, parentId } = body;

        if (!name) {
            return NextResponse.json(
                { error: "Category name is required" },
                { status: 400 }
            );
        }

        // Generate slug from name
        const slug = name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");

        const [newCategory] = await db
            .insert(categories)
            .values({
                name,
                slug,
                description: description || null,
                parentId: parentId || null,
            })
            .returning();

        return NextResponse.json(
            { message: "Category created successfully", category: newCategory },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating category:", error);
        return NextResponse.json(
            { error: "Failed to create category" },
            { status: 500 }
        );
    }
}
