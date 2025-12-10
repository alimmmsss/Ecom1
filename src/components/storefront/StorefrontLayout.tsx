import { Header } from "@/components/storefront/Header";
import { Footer } from "@/components/storefront/Footer";
import { WhatsAppWidget } from "@/components/storefront/WhatsAppWidget";
import { WishlistDrawer } from "@/components/storefront/WishlistDrawer";

interface StorefrontLayoutProps {
    children: React.ReactNode;
}

export function StorefrontLayout({ children }: StorefrontLayoutProps) {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <WhatsAppWidget />
            <WishlistDrawer />
        </div>
    );
}
