import { z } from "zod";

// ============================================
// PRODUCT VALIDATIONS
// ============================================

export const createProductSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    description: z.string().optional(),
    basePrice: z.coerce.number().positive("Price must be positive"),
    discountPrice: z.coerce.number().positive().optional().nullable(),
    categoryId: z.string().uuid().optional().nullable(),
    images: z.array(z.string().url()).default([]),
    isActive: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
    isNewArrival: z.boolean().default(false),
    isBestSeller: z.boolean().default(false),
});

export const updateProductSchema = createProductSchema.partial();

// ============================================
// VARIANT VALIDATIONS
// ============================================

export const createVariantSchema = z.object({
    productId: z.string().uuid(),
    size: z.string().min(1, "Size is required"),
    color: z.string().min(1, "Color is required"),
    colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    sku: z.string().optional(),
    stockCount: z.coerce.number().int().min(0).default(0),
    priceModifier: z.coerce.number().default(0),
});

// ============================================
// CATEGORY VALIDATIONS
// ============================================

export const createCategorySchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    description: z.string().optional(),
    image: z.string().url().optional(),
    parentId: z.string().uuid().optional().nullable(),
});

// ============================================
// ORDER VALIDATIONS
// ============================================

export const shippingAddressSchema = z.object({
    fullName: z.string().min(2, "Full name is required"),
    phone: z.string().min(10, "Valid phone number is required"),
    address: z.string().min(5, "Address is required"),
    city: z.string().min(2, "City is required"),
    postalCode: z.string().optional(),
    country: z.string().min(2, "Country is required"),
});

export const orderItemSchema = z.object({
    productId: z.string().uuid(),
    variantId: z.string().uuid(),
    productName: z.string(),
    variantInfo: z.string().optional(),
    quantity: z.coerce.number().int().positive(),
    priceAtPurchase: z.coerce.number().positive(),
});

export const createOrderSchema = z.object({
    userId: z.string().uuid().optional(),
    guestEmail: z.string().email().optional(),
    guestPhone: z.string().optional(),
    shippingAddress: shippingAddressSchema,
    items: z.array(orderItemSchema).min(1, "At least one item is required"),
    paymentMethod: z.string().optional(),
    notes: z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
    status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]),
});

// ============================================
// USER VALIDATIONS
// ============================================

export const registerUserSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginUserSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

// ============================================
// QUERY PARAMS VALIDATIONS
// ============================================

export const productQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(12),
    category: z.string().optional(),
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
    size: z.string().optional(),
    color: z.string().optional(),
    sort: z.enum(["newest", "price-asc", "price-desc", "name"]).default("newest"),
    search: z.string().optional(),
    featured: z.coerce.boolean().optional(),
    newArrivals: z.coerce.boolean().optional(),
    bestSellers: z.coerce.boolean().optional(),
});

// ============================================
// TYPE EXPORTS
// ============================================

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type ProductQueryParams = z.infer<typeof productQuerySchema>;
