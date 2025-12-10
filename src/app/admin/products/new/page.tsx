import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = {
    title: "Add New Product | Admin Dashboard",
};

export default function NewProductPage() {
    return (
        <div className="p-6 lg:p-8">
            <ProductForm />
        </div>
    );
}
