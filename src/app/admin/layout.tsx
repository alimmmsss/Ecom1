import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, currentUser } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Settings,
    BarChart3,
    Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const sidebarLinks = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Settings", href: "/admin/settings", icon: Settings },
];

// Admin emails that have access to the dashboard
const ADMIN_EMAILS = [
    "alim111973@gmail.com",
    "admin@fashionstore.com",
];

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { userId } = await auth();
    const user = await currentUser();

    // Redirect if not authenticated
    if (!userId || !user) {
        redirect("/sign-in?redirect_url=/admin");
    }

    // Check if user is admin (by email or Clerk metadata)
    const userEmail = user.emailAddresses[0]?.emailAddress;
    const isAdmin = ADMIN_EMAILS.includes(userEmail || "") ||
        user.publicMetadata?.role === "admin";

    if (!isAdmin) {
        redirect("/");
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white hidden lg:block">
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="p-6 border-b border-gray-800">
                        <Link href="/admin" className="text-xl font-bold">
                            FASHION<span className="text-gray-500">ADMIN</span>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        {sidebarLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                            >
                                <link.icon className="w-5 h-5" />
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* User Info with Clerk UserButton */}
                    <div className="p-4 border-t border-gray-800">
                        <div className="flex items-center gap-3">
                            <UserButton
                                afterSignOutUrl="/"
                                appearance={{
                                    elements: {
                                        avatarBox: "w-10 h-10"
                                    }
                                }}
                            />
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">
                                    {user.firstName} {user.lastName}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                    {userEmail}
                                </p>
                            </div>
                        </div>
                        <Link href="/">
                            <Button
                                variant="ghost"
                                className="w-full mt-4 text-gray-400 hover:text-white hover:bg-gray-800"
                            >
                                Back to Store
                            </Button>
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-gray-900 text-white p-4 flex items-center justify-between">
                <Link href="/admin" className="text-lg font-bold">
                    FASHION<span className="text-gray-500">ADMIN</span>
                </Link>
                <div className="flex items-center gap-2">
                    <UserButton afterSignOutUrl="/" />
                    <Button variant="ghost" size="icon" className="text-white">
                        <Menu className="w-6 h-6" />
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <main className="lg:ml-64 min-h-screen">
                <div className="pt-16 lg:pt-0">{children}</div>
            </main>
        </div>
    );
}
