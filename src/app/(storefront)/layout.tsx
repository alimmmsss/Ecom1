import { Header } from "@/components/storefront/Header";
import { Footer } from "@/components/storefront/Footer";
import { WhatsAppWidget } from "@/components/storefront/WhatsAppWidget";
import { CartDrawer } from "@/components/storefront/CartDrawer";

interface StorefrontLayoutProps {
    children: React.ReactNode;
}

export default function StorefrontLayout({ children }: StorefrontLayoutProps) {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <WhatsAppWidget
                phoneNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+1234567890"}
                message="Hi! I'm interested in your products. Can you help me?"
            />
        </div>
    );
}
