import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { compare } from "bcryptjs";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const { handlers, signIn, signOut, auth } = NextAuth({
    // @ts-ignore - DrizzleAdapter type compatibility with NextAuth v5
    adapter: DrizzleAdapter(db),
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
        newUser: "/register",
        error: "/login",
    },
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            profile(profile) {
                return {
                    id: profile.sub,
                    name: profile.name,
                    email: profile.email,
                    image: profile.picture,
                    role: "customer",
                };
            },
        }),
        Facebook({
            clientId: process.env.FACEBOOK_CLIENT_ID!,
            clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
            profile(profile) {
                return {
                    id: profile.id,
                    name: profile.name,
                    email: profile.email,
                    image: profile.picture?.data?.url,
                    role: "customer",
                };
            },
        }),
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email and password are required");
                }

                const email = credentials.email as string;
                const password = credentials.password as string;

                const user = await db.query.users.findFirst({
                    where: eq(users.email, email),
                });

                if (!user || !user.password) {
                    throw new Error("Invalid email or password");
                }

                const isPasswordValid = await compare(password, user.password);

                if (!isPasswordValid) {
                    throw new Error("Invalid email or password");
                }

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    role: user.role,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
                token.role = (user as { role?: string }).role || "customer";
            }

            // Handle session update
            if (trigger === "update" && session) {
                token.name = session.name;
            }

            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
            }
            return session;
        },
        async signIn({ user, account }) {
            // For OAuth providers, check if user exists and update authProvider
            if (account?.provider !== "credentials") {
                const existingUser = await db.query.users.findFirst({
                    where: eq(users.email, user.email!),
                });

                if (existingUser) {
                    await db
                        .update(users)
                        .set({
                            authProvider: account?.provider as "google" | "facebook",
                            image: user.image || existingUser.image,
                        })
                        .where(eq(users.id, existingUser.id));
                }
            }
            return true;
        },
    },
    events: {
        async createUser({ user }) {
            // Set default role for new users
            if (user.id) {
                await db
                    .update(users)
                    .set({ role: "customer" })
                    .where(eq(users.id, user.id));
            }
        },
    },
});

// Type extensions for NextAuth
declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            name: string;
            email: string;
            image?: string;
            role: string;
        };
    }

    interface User {
        role?: string;
    }
}
