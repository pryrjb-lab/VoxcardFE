export type VoxProductId =
  | "card-black"
  | "card-white"
  | "keychain"
  | "wristband"
  | "bundle-duo-keychain"
  | "bundle-duo-wristband"
  | "bundle-trio";

export interface VoxProduct {
  id: VoxProductId;
  name: string;
  variant: string;
  price: number;
  priceFormatted: string;
  paymentUrl: string;
  image: string;
  imageBg: "dark" | "light";
  imageStyle: "card" | "keychain" | "wristband" | "bundle";
  badge?: string;
  features: string[];
}

export const VOX_PRODUCTS: Record<VoxProductId, VoxProduct> = {
  "card-black": {
    id: "card-black",
    name: "VoxCard Smart Business Card",
    variant: "Premium Black",
    price: 39.99,
    priceFormatted: "$39.99",
    paymentUrl: "https://product.voxlumedia.com/vox-nfc-card",
    image: "/assets/voxcard-premium-black.png",
    imageBg: "dark",
    imageStyle: "card",
    badge: "Flagship",
    features: [
      "Premium physical business card",
      "Powered by the Voxlumedia Smart Chip",
      "Free US shipping · Ships in 5–7 business days",
      "One-time purchase · No monthly subscription",
    ],
  },
  "card-white": {
    id: "card-white",
    name: "VoxCard Smart Business Card",
    variant: "Classic White",
    price: 39.99,
    priceFormatted: "$39.99",
    paymentUrl: "https://product.voxlumedia.com/vox-nfc-card",
    image: "/assets/voxcard-classic-white.png",
    imageBg: "light",
    imageStyle: "card",
    badge: "Flagship",
    features: [
      "Premium physical business card",
      "Powered by the Voxlumedia Smart Chip",
      "Free US shipping · Ships in 5–7 business days",
      "One-time purchase · No monthly subscription",
    ],
  },
  keychain: {
    id: "keychain",
    name: "VoxCard Smart Keychain",
    variant: "Black",
    price: 39.99,
    priceFormatted: "$39.99",
    paymentUrl: "https://product.voxlumedia.com/vox-card-keychain",
    image: "/assets/voxcard-keychain-dua-sudut.png",
    imageBg: "dark",
    imageStyle: "keychain",
    features: [
      "Compact and portable",
      "Powered by the Voxlumedia Smart Chip",
      "Fits right on your keys · Durable teardrop fob",
      "One-time purchase · No monthly subscription",
    ],
  },
  wristband: {
    id: "wristband",
    name: "VoxCard Smart Wristband",
    variant: "Black",
    price: 39.99,
    priceFormatted: "$39.99",
    paymentUrl: "https://product.voxlumedia.com/vox-card-wristband",
    image: "/assets/voxcard-wristband-dua-tampilan.png",
    imageBg: "dark",
    imageStyle: "wristband",
    features: [
      "Wearable smart business identity",
      "Powered by the Voxlumedia Smart Chip",
      "Adjustable soft band — fits 5.9–8.3 in wrists",
      "One-time purchase · No monthly subscription",
    ],
  },
  "bundle-duo-keychain": {
    id: "bundle-duo-keychain",
    name: "Duo Bundle",
    variant: "Card + Keychain",
    price: 59.99,
    priceFormatted: "$59.99",
    paymentUrl: "https://product.voxlumedia.com/vox-card-duo-bundle-card-keychain",
    image: "/assets/WhatsApp_Image_2026-12-01_at_13.56.52-removebg-preview.png",
    imageBg: "dark",
    imageStyle: "bundle",
    badge: "Bundle",
    features: [
      "1 VoxCard Smart Business Card",
      "1 VoxCard Smart Keychain",
      "Digital profile included",
      "No monthly subscription",
    ],
  },
  "bundle-duo-wristband": {
    id: "bundle-duo-wristband",
    name: "Duo Bundle",
    variant: "Card + Wristband",
    price: 59.99,
    priceFormatted: "$59.99",
    paymentUrl: "https://product.voxlumedia.com/vox-card-duo-bundle-card-wristband",
    image: "/assets/WhatsApp_Image_2026-12-01_at_13.56.51-removebg-preview.png",
    imageBg: "dark",
    imageStyle: "bundle",
    badge: "Bundle",
    features: [
      "1 VoxCard Smart Business Card",
      "1 VoxCard Smart Wristband",
      "Digital profile included",
      "No monthly subscription",
    ],
  },
  "bundle-trio": {
    id: "bundle-trio",
    name: "Trio Bundle",
    variant: "Card + Keychain + Wristband",
    price: 79.99,
    priceFormatted: "$79.99",
    paymentUrl: "https://product.voxlumedia.com/vox-card-trio-bundle",
    image: "/assets/WhatsApp_Image_2026-12-01_at_13.56.52__1_-removebg-preview.png",
    imageBg: "dark",
    imageStyle: "bundle",
    badge: "Best Value",
    features: [
      "1 VoxCard Smart Business Card",
      "1 VoxCard Smart Keychain",
      "1 VoxCard Smart Wristband",
      "No monthly subscription",
    ],
  },
};

const SELECTED_PRODUCT_STORAGE_KEY = "voxcard_selected_product";

export function saveSelectedProduct(productId: VoxProductId): void {
  try {
    localStorage.setItem(SELECTED_PRODUCT_STORAGE_KEY, productId);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getSelectedProduct(): VoxProduct | null {
  try {
    const raw = localStorage.getItem(SELECTED_PRODUCT_STORAGE_KEY);
    if (!raw) return null;
    return VOX_PRODUCTS[raw as VoxProductId] ?? null;
  } catch {
    return null;
  }
}

export function clearSelectedProduct(): void {
  try {
    localStorage.removeItem(SELECTED_PRODUCT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function buildProductPaymentUrl(product: VoxProduct): string {
  return product.paymentUrl;
}

export type CoreProductKey = "card" | "keychain" | "wristband";

export interface PurchasedProductsStatus {
  card: boolean;
  keychain: boolean;
  wristband: boolean;
}

export const DEFAULT_PURCHASED_STATUS: PurchasedProductsStatus = {
  card: true,
  keychain: false,
  wristband: false,
};

export interface DashboardCoreProduct {
  key: CoreProductKey;
  productId: VoxProductId;
  name: string;
  subtitle: string;
  priceFormatted: string;
  paymentUrl: string;
  image: string;
  imageStyle: "card" | "keychain" | "wristband";
}

export const DASHBOARD_CORE_PRODUCTS: DashboardCoreProduct[] = [
  {
    key: "card",
    productId: "card-black",
    name: "VoxCard Smart Business Card",
    subtitle: "Premium NFC physical business card",
    priceFormatted: "$39.99",
    paymentUrl: VOX_PRODUCTS["card-black"].paymentUrl,
    image: VOX_PRODUCTS["card-black"].image,
    imageStyle: "card",
  },
  {
    key: "keychain",
    productId: "keychain",
    name: "VoxCard Smart Keychain",
    subtitle: "Compact NFC fob for your keys",
    priceFormatted: "$39.99",
    paymentUrl: VOX_PRODUCTS.keychain.paymentUrl,
    image: VOX_PRODUCTS.keychain.image,
    imageStyle: "keychain",
  },
  {
    key: "wristband",
    productId: "wristband",
    name: "VoxCard Smart Wristband",
    subtitle: "Wearable NFC smart wristband",
    priceFormatted: "$39.99",
    paymentUrl: VOX_PRODUCTS.wristband.paymentUrl,
    image: VOX_PRODUCTS.wristband.image,
    imageStyle: "wristband",
  },
];

/**
 * Resolves purchase status updates when a product (or bundle) is purchased via backend/webhook.
 * - Product 1 (Smart Business Card) -> marks card
 * - Product 2 (Smart Keychain) -> marks keychain
 * - Product 3 (Smart Wristband) -> marks wristband
 * - Product 4 (Duo Bundle) -> marks card + keychain (or card + wristband if specified)
 * - Product 5 (Trio Bundle) -> marks all 3 core products (card, keychain, wristband)
 */
export function markProductAsPurchased(
  current: PurchasedProductsStatus,
  purchasedProduct: string
): PurchasedProductsStatus {
  const normalized = purchasedProduct.trim().toLowerCase();
  if (!normalized) return current;

  const next = { ...current };

  // Product 5: Trio Bundle -> all 3 products
  if (
    normalized === "5" ||
    normalized === "product_5" ||
    normalized === "trio" ||
    normalized === "bundle-trio" ||
    normalized === "vox-card-trio-bundle" ||
    normalized.includes("trio")
  ) {
    next.card = true;
    next.keychain = true;
    next.wristband = true;
    return next;
  }

  // Product 4 (Duo Card + Wristband variant if passed via webhook)
  if (
    normalized === "bundle-duo-wristband" ||
    normalized === "vox-card-duo-bundle-card-wristband" ||
    (normalized.includes("duo") && normalized.includes("wristband"))
  ) {
    next.card = true;
    next.wristband = true;
    return next;
  }

  // Product 4: Duo Bundle -> Product 1 (card) and Product 2 (keychain)
  if (
    normalized === "4" ||
    normalized === "product_4" ||
    normalized === "duo" ||
    normalized === "bundle-duo" ||
    normalized === "bundle-duo-keychain" ||
    normalized === "vox-card-duo-bundle-card-keychain" ||
    normalized.includes("duo")
  ) {
    next.card = true;
    next.keychain = true;
    return next;
  }

  // Product 1: Smart Business Card
  if (
    normalized === "1" ||
    normalized === "product_1" ||
    normalized === "card" ||
    normalized === "card-black" ||
    normalized === "card-white" ||
    normalized === "vox-nfc-card" ||
    normalized.includes("business card")
  ) {
    next.card = true;
  }

  // Product 2: Smart Keychain
  if (
    normalized === "2" ||
    normalized === "product_2" ||
    normalized === "keychain" ||
    normalized === "vox-card-keychain" ||
    normalized.includes("keychain")
  ) {
    next.keychain = true;
  }

  // Product 3: Smart Wristband
  if (
    normalized === "3" ||
    normalized === "product_3" ||
    normalized === "wristband" ||
    normalized === "vox-card-wristband" ||
    normalized.includes("wristband")
  ) {
    next.wristband = true;
  }

  return next;
}

export function resolvePurchasedProducts(
  backendData?: string | string[] | Partial<PurchasedProductsStatus> | null
): PurchasedProductsStatus {
  if (!backendData) {
    return { ...DEFAULT_PURCHASED_STATUS };
  }

  if (typeof backendData === "string") {
    const trimmed = backendData.trim();
    if (!trimmed) {
      return { ...DEFAULT_PURCHASED_STATUS };
    }

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed) as
          | string
          | string[]
          | Partial<PurchasedProductsStatus>
          | null;
        return resolvePurchasedProducts(parsed);
      } catch {
        // Fall through to comma-separated product parsing
      }
    }

    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .reduce<PurchasedProductsStatus>(
        (acc, item) => markProductAsPurchased(acc, item),
        { ...DEFAULT_PURCHASED_STATUS }
      );
  }

  if (Array.isArray(backendData)) {
    return backendData.reduce<PurchasedProductsStatus>(
      (acc, item) => (typeof item === "string" ? markProductAsPurchased(acc, item) : acc),
      { ...DEFAULT_PURCHASED_STATUS }
    );
  }

  if (Object.keys(backendData).length === 0) {
    return { ...DEFAULT_PURCHASED_STATUS };
  }

  return {
    card: Boolean(backendData.card),
    keychain: Boolean(backendData.keychain),
    wristband: Boolean(backendData.wristband),
  };
}
