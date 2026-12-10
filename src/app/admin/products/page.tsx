import Link from "next/link";
import { Plus } from "lucide-react";
import { getSiteContent, listAdminProducts, listCategoryRefs } from "@/lib/data";
import { PageHeader, btn } from "@/components/admin/ui";
import ProductsTable from "./ProductsTable";

export default async function AdminProductsPage() {
  const [products, categories, content] = await Promise.all([listAdminProducts(), listCategoryRefs(), getSiteContent()]);
  return (
    <>
      <PageHeader
        title="Products"
        description={`${products.length} products in your catalog`}
        actions={<Link href="/admin/products/new" className={btn.primary}><Plus size={16} /> Add product</Link>}
      />
      <ProductsTable products={products} categories={categories} currency={content.commerce.currencySymbol} />
    </>
  );
}
