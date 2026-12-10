import { listAdminCategories } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import CategoriesManager from "./CategoriesManager";

export default async function AdminCategoriesPage() {
  const categories = await listAdminCategories();
  return (
    <>
      <PageHeader title="Categories" description="Categories appear in the store menu, home page and shop filters." />
      <CategoriesManager categories={categories} />
    </>
  );
}
