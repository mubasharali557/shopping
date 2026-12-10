/**
 * Shape of the editable site content returned by the backend (GET /api/content).
 * The backend validates it and fills in defaults (Backend/src/lib/content-schema.ts).
 */
export interface SiteContent {
  storeName: string;
  tagline: string;
  announcement: { enabled: boolean; text: string; link: string };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    image: string;
    primaryLabel: string;
    primaryLink: string;
    secondaryLabel: string;
    secondaryLink: string;
  };
  home: {
    showCategories: boolean;
    categoriesTitle: string;
    categoriesSubtitle: string;
    showFeatured: boolean;
    featuredTitle: string;
    featuredSubtitle: string;
    showNew: boolean;
    newTitle: string;
    newSubtitle: string;
    promoEnabled: boolean;
    promoTitle: string;
    promoText: string;
    promoImage: string;
    promoButtonLabel: string;
    promoButtonLink: string;
  };
  perks: { title: string; text: string }[];
  footer: { about: string };
  contact: { email: string; phone: string; address: string };
  social: { facebook: string; instagram: string; twitter: string; youtube: string; tiktok: string };
  productInfo: { details: string; shippingReturns: string };
  commerce: {
    currencySymbol: string;
    /** Flat delivery charge added to every order, in paisa (25000 = Rs. 250). */
    shippingFeeCents: number;
    taxRatePercent: number;
  };
}
