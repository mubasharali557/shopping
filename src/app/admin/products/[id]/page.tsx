import { notFound } from "next/navigation";
import { getAdminProduct, getSiteContent, listCategoryRefs } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const [product, categories, content] = await Promise.all([getAdminProduct(params.id), listCategoryRefs(), getSiteContent()]);
  if (!product) notFound();
  return (
    <>
      <PageHeader title={product.name} description="Changes appear on the store as soon as you save." back={{ href: "/admin/products", label: "Products" }} />
      <ProductForm key={product.id} product={product} categories={categories} currency={content.commerce.currencySymbol} />
    </>
  );
}
