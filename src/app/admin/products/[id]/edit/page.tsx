import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { ProductForm } from "@/components/admin/ProductForm";

interface EditProductPageProps {
    params: Promise<{ id: string }>;
}

async function getProduct(id: string) {
    const product = await db.query.products.findFirst({
        where: eq(products.id, id),
        with: {
            variants: true,
        },
    });

    if (!product) return null;

    return {
        id: product.id,
        name: product.name,
        description: product.description || "",
        basePrice: product.basePrice,
        discountPrice: product.discountPrice || "",
        categoryId: product.categoryId || "",
        images: product.images || [],
        isActive: product.isActive,
        isNewArrival: product.isNewArrival,
        isBestSeller: product.isBestSeller,
        isFeatured: product.isFeatured,
        variants: product.variants.map((v) => ({
            id: v.id,
            size: v.size,
            color: v.color,
            colorHex: v.colorHex || "#000000",
            stockCount: v.stockCount,
            priceModifier: v.priceModifier || "0",
        })),
    };
}

export async function generateMetadata({ params }: EditProductPageProps) {
    const { id } = await params;
    const product = await getProduct(id);

    if (!product) {
        return { title: "Product Not Found" };
    }

    return {
        title: `Edit ${product.name} | Admin Dashboard`,
    };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
    const { id } = await params;
    const product = await getProduct(id);

    if (!product) {
        notFound();
    }

    return (
        <div className="p-6 lg:p-8">
            <ProductForm initialData={product} isEditing />
        </div>
    );
}
