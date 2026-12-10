import { getCurrentAdmin } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import AccountForms from "./AccountForms";

export default async function AccountPage() {
  const admin = await getCurrentAdmin();
  return (
    <>
      <PageHeader title="Account" description="Your admin profile and password." />
      <AccountForms username={admin.username} displayName={admin.displayName} passwordChangedAt={admin.passwordChangedAt} />
    </>
  );
}
