import {
    pgTable,
    uuid,
    varchar,
    text,
    decimal,
    integer,
    boolean,
    timestamp,
    jsonb,
    pgEnum,
    index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ============================================
// ENUMS
// ============================================

export const userRoleEnum = pgEnum("user_role", ["admin", "customer"]);
export const authProviderEnum = pgEnum("auth_provider", ["credentials", "google", "facebook"]);
export const orderStatusEnum = pgEnum("order_status", [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
]);

// ============================================
// USERS TABLE
// ============================================

export const users = pgTable(
    "users",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        name: varchar("name", { length: 255 }).notNull(),
        email: varchar("email", { length: 255 }).notNull().unique(),
        emailVerified: timestamp("email_verified", { mode: "date" }),
        password: varchar("password", { length: 255 }),
        image: text("image"),
        role: userRoleEnum("role").default("customer").notNull(),
        authProvider: authProviderEnum("auth_provider").default("credentials").notNull(),
        phone: varchar("phone", { length: 20 }),
        createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
    },
    (table) => [index("users_email_idx").on(table.email)]
);

// ============================================
// CATEGORIES TABLE
// ============================================

export const categories = pgTable(
    "categories",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        name: varchar("name", { length: 100 }).notNull(),
        slug: varchar("slug", { length: 100 }).notNull().unique(),
        description: text("description"),
        image: text("image"),
        parentId: uuid("parent_id"),
        createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    },
    (table) => [
        index("categories_slug_idx").on(table.slug),
        index("categories_parent_idx").on(table.parentId),
    ]
);

// ============================================
// PRODUCTS TABLE
// ============================================

export const products = pgTable(
    "products",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        name: varchar("name", { length: 255 }).notNull(),
        slug: varchar("slug", { length: 255 }).notNull().unique(),
        description: text("description"),
        basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
        discountPrice: decimal("discount_price", { precision: 10, scale: 2 }),
        categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
        images: jsonb("images").$type<string[]>().default([]),
        isActive: boolean("is_active").default(true).notNull(),
        isFeatured: boolean("is_featured").default(false).notNull(),
        isNewArrival: boolean("is_new_arrival").default(false).notNull(),
        isBestSeller: boolean("is_best_seller").default(false).notNull(),
        createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
    },
    (table) => [
        index("products_slug_idx").on(table.slug),
        index("products_category_idx").on(table.categoryId),
        index("products_active_idx").on(table.isActive),
    ]
);

// ============================================
// VARIANTS TABLE
// ============================================

export const variants = pgTable(
    "variants",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        productId: uuid("product_id")
            .references(() => products.id, { onDelete: "cascade" })
            .notNull(),
        size: varchar("size", { length: 20 }).notNull(), // S, M, L, XL, etc.
        color: varchar("color", { length: 50 }).notNull(),
        colorHex: varchar("color_hex", { length: 7 }), // #FFFFFF
        sku: varchar("sku", { length: 50 }).unique(),
        stockCount: integer("stock_count").default(0).notNull(),
        priceModifier: decimal("price_modifier", { precision: 10, scale: 2 }).default("0"),
    },
    (table) => [
        index("variants_product_idx").on(table.productId),
        index("variants_stock_idx").on(table.stockCount),
    ]
);

// ============================================
// ORDERS TABLE
// ============================================

export const orders = pgTable(
    "orders",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        orderNumber: varchar("order_number", { length: 20 }).notNull().unique(),
        userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
        guestEmail: varchar("guest_email", { length: 255 }),
        guestPhone: varchar("guest_phone", { length: 20 }),
        status: orderStatusEnum("status").default("pending").notNull(),
        subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
        shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }).default("0"),
        discount: decimal("discount", { precision: 10, scale: 2 }).default("0"),
        totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
        shippingAddress: jsonb("shipping_address").$type<{
            fullName: string;
            phone: string;
            address: string;
            city: string;
            postalCode?: string;
            country: string;
        }>(),
        paymentMethod: varchar("payment_method", { length: 50 }),
        paymentStatus: varchar("payment_status", { length: 20 }).default("unpaid"),
        notes: text("notes"),
        createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
    },
    (table) => [
        index("orders_user_idx").on(table.userId),
        index("orders_status_idx").on(table.status),
        index("orders_number_idx").on(table.orderNumber),
    ]
);

// ============================================
// ORDER ITEMS TABLE
// ============================================

export const orderItems = pgTable(
    "order_items",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        orderId: uuid("order_id")
            .references(() => orders.id, { onDelete: "cascade" })
            .notNull(),
        productId: uuid("product_id")
            .references(() => products.id, { onDelete: "set null" }),
        variantId: uuid("variant_id")
            .references(() => variants.id, { onDelete: "set null" }),
        productName: varchar("product_name", { length: 255 }).notNull(),
        variantInfo: varchar("variant_info", { length: 100 }), // "Size: M, Color: Blue"
        quantity: integer("quantity").notNull(),
        priceAtPurchase: decimal("price_at_purchase", { precision: 10, scale: 2 }).notNull(),
        totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
    },
    (table) => [
        index("order_items_order_idx").on(table.orderId),
        index("order_items_product_idx").on(table.productId),
    ]
);

// ============================================
// NEXTAUTH TABLES
// ============================================

export const accounts = pgTable(
    "accounts",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        type: varchar("type", { length: 255 }).notNull(),
        provider: varchar("provider", { length: 255 }).notNull(),
        providerAccountId: varchar("provider_account_id", { length: 255 }).notNull(),
        refresh_token: text("refresh_token"),
        access_token: text("access_token"),
        expires_at: integer("expires_at"),
        token_type: varchar("token_type", { length: 255 }),
        scope: varchar("scope", { length: 255 }),
        id_token: text("id_token"),
        session_state: varchar("session_state", { length: 255 }),
    },
    (table) => [index("accounts_user_idx").on(table.userId)]
);

export const sessions = pgTable(
    "sessions",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        sessionToken: varchar("session_token", { length: 255 }).notNull().unique(),
        userId: uuid("user_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
        expires: timestamp("expires", { mode: "date" }).notNull(),
    },
    (table) => [index("sessions_user_idx").on(table.userId)]
);

export const verificationTokens = pgTable("verification_tokens", {
    identifier: varchar("identifier", { length: 255 }).notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
});

// ============================================
// RELATIONS
// ============================================

export const usersRelations = relations(users, ({ many }) => ({
    orders: many(orders),
    accounts: many(accounts),
    sessions: many(sessions),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
    parent: one(categories, {
        fields: [categories.parentId],
        references: [categories.id],
        relationName: "categoryParent",
    }),
    children: many(categories, { relationName: "categoryParent" }),
    products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
    category: one(categories, {
        fields: [products.categoryId],
        references: [categories.id],
    }),
    variants: many(variants),
    orderItems: many(orderItems),
}));

export const variantsRelations = relations(variants, ({ one }) => ({
    product: one(products, {
        fields: [variants.productId],
        references: [products.id],
    }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
    user: one(users, {
        fields: [orders.userId],
        references: [users.id],
    }),
    items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
    order: one(orders, {
        fields: [orderItems.orderId],
        references: [orders.id],
    }),
    product: one(products, {
        fields: [orderItems.productId],
        references: [products.id],
    }),
    variant: one(variants, {
        fields: [orderItems.variantId],
        references: [variants.id],
    }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
    user: one(users, {
        fields: [accounts.userId],
        references: [users.id],
    }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
    user: one(users, {
        fields: [sessions.userId],
        references: [users.id],
    }),
}));

// ============================================
// TYPE EXPORTS
// ============================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type Variant = typeof variants.$inferSelect;
export type NewVariant = typeof variants.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;
