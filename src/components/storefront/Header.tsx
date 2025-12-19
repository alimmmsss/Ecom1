"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignedIn, SignedOut, UserButton, useUser } from "@clerk/nextjs";
import {
    Search,
    ShoppingBag,
    User,
    Menu,
    X,
    ChevronDown,
    Heart,
    Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

const navLinks = [
    { label: "Men", href: "/products?category=men" },
    { label: "Women", href: "/products?category=women" },
    { label: "Kids", href: "/products?category=kids" },
    { label: "New Arrivals", href: "/products?newArrivals=true" },
    { label: "Sale", href: "/products?sale=true" },
];

// Admin email that has access to the dashboard
const ADMIN_EMAIL = "alim111973@gmail.com";

export function Header() {
    const { user, isLoaded } = useUser();
    const pathname = usePathname();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [isMounted, setIsMounted] = useState(false);

    const { getTotalItems, toggleCart } = useCartStore();
    const { getItemCount, toggleWishlist } = useWishlistStore();

    // Only calculate these after mount to avoid hydration mismatch
    const cartItemsCount = isMounted ? getTotalItems() : 0;
    const wishlistItemsCount = isMounted ? getItemCount() : 0;
    const isAdmin = isMounted && isLoaded && user?.emailAddresses?.[0]?.emailAddress === ADMIN_EMAIL;

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Set mounted flag after hydration to avoid server/client mismatch
    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
    }, [isMobileMenuOpen]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
        }
    };

    return (
        <>
            {/* Announcement Bar */}
            <div className="bg-black text-white text-center py-2 text-sm">
                <p>
                    Free Shipping on orders over $100 |{" "}
                    <Link href="/products?sale=true" className="underline hover:no-underline">
                        Shop Sale
                    </Link>
                </p>
            </div>

            {/* Main Header */}
            <header
                className={cn(
                    "sticky top-0 z-50 w-full transition-all duration-300",
                    isScrolled
                        ? "bg-white/95 backdrop-blur-md shadow-sm"
                        : "bg-white"
                )}
            >
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between h-16 lg:h-20">
                        {/* Mobile Menu Button */}
                        <button
                            className="lg:hidden p-2 -ml-2"
                            onClick={() => setIsMobileMenuOpen(true)}
                            aria-label="Open menu"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        {/* Logo */}
                        <Link
                            href="/"
                            className="text-xl lg:text-2xl font-bold tracking-tight"
                        >
                            FASHION<span className="text-gray-500">STORE</span>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden lg:flex items-center gap-8">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={cn(
                                        "relative text-sm font-medium tracking-wide uppercase transition-colors hover:text-gray-600",
                                        pathname === link.href
                                            ? "text-black after:absolute after:left-0 after:bottom-0 after:w-full after:h-0.5 after:bg-black"
                                            : "text-gray-700"
                                    )}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2 lg:gap-4">
                            {/* Search */}
                            <div className="hidden md:block relative">
                                {isSearchOpen ? (
                                    <form onSubmit={handleSearch} className="flex items-center">
                                        <Input
                                            type="search"
                                            placeholder="Search products..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-64 pr-10"
                                            autoFocus
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-2 p-1"
                                            onClick={() => setIsSearchOpen(false)}
                                        >
                                            <X className="w-4 h-4 text-gray-500" />
                                        </button>
                                    </form>
                                ) : (
                                    <button
                                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                        onClick={() => setIsSearchOpen(true)}
                                        aria-label="Search"
                                    >
                                        <Search className="w-5 h-5" />
                                    </button>
                                )}
                            </div>

                            {/* Wishlist */}
                            <button
                                className="hidden lg:flex relative p-2 hover:bg-gray-100 rounded-full transition-colors"
                                aria-label="Wishlist"
                                onClick={toggleWishlist}
                            >
                                <Heart className="w-5 h-5" />
                                {wishlistItemsCount > 0 && (
                                    <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-red-500 text-white">
                                        {wishlistItemsCount > 9 ? "9+" : wishlistItemsCount}
                                    </Badge>
                                )}
                            </button>

                            {/* Admin Link - Only visible to admin */}
                            {isAdmin && (
                                <Link
                                    href="/admin"
                                    className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 transition-colors"
                                >
                                    <Settings className="w-4 h-4" />
                                    Admin
                                </Link>
                            )}

                            {/* User Account - Clerk Auth */}
                            <SignedIn>
                                <UserButton
                                    afterSignOutUrl="/"
                                    appearance={{
                                        elements: {
                                            avatarBox: "w-9 h-9"
                                        }
                                    }}
                                />
                            </SignedIn>
                            <SignedOut>
                                <Link
                                    href="/sign-in"
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                    aria-label="Sign In"
                                >
                                    <User className="w-5 h-5" />
                                </Link>
                            </SignedOut>

                            {/* Cart */}
                            <button
                                className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
                                onClick={toggleCart}
                                aria-label="Cart"
                            >
                                <ShoppingBag className="w-5 h-5" />
                                {cartItemsCount > 0 && (
                                    <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-black text-white">
                                        {cartItemsCount > 9 ? "9+" : cartItemsCount}
                                    </Badge>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            <div
                className={cn(
                    "fixed inset-0 z-50 lg:hidden transition-all duration-300",
                    isMobileMenuOpen
                        ? "opacity-100 pointer-events-auto"
                        : "opacity-0 pointer-events-none"
                )}
            >
                <div
                    className="absolute inset-0 bg-black/50"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
                <div
                    className={cn(
                        "absolute left-0 top-0 h-full w-full max-w-xs bg-white shadow-xl transition-transform duration-300",
                        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                >
                    <div className="p-4 border-b flex items-center justify-between">
                        <span className="text-lg font-bold">Menu</span>
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="p-2 hover:bg-gray-100 rounded-full"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Mobile Search */}
                    <div className="p-4 border-b">
                        <form onSubmit={handleSearch}>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    type="search"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </form>
                    </div>

                    {/* Mobile Nav Links */}
                    <nav className="p-4">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "block py-3 text-lg font-medium border-b transition-colors",
                                    pathname === link.href ? "text-black" : "text-gray-700"
                                )}
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Mobile Account Links */}
                    <div className="p-4 border-t mt-auto">
                        {isAdmin && (
                            <Link
                                href="/admin"
                                className="flex items-center gap-2 py-3 text-gray-900 font-semibold border-b"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <Settings className="w-5 h-5" />
                                Admin Dashboard
                            </Link>
                        )}
                        <Link
                            href="/sign-in"
                            className="block py-3 text-gray-700"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Sign In
                        </Link>
                        <Link
                            href="/sign-up"
                            className="block py-3 text-gray-700"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Create Account
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
