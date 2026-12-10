import { getSiteContent, listCategoryRefs } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const [categories, content] = await Promise.all([listCategoryRefs(), getSiteContent()]);
  return (
    <>
      <PageHeader title="Add product" back={{ href: "/admin/products", label: "Products" }} />
      <ProductForm categories={categories} currency={content.commerce.currencySymbol} />
    </>
  );
}
