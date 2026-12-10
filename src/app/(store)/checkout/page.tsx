import type { Metadata } from "next";
import { getSiteContent } from "@/lib/data";
import CheckoutView from "./CheckoutView";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const { commerce, storeName } = await getSiteContent();
  return <CheckoutView currency={commerce.currencySymbol} storeName={storeName} />;
}
